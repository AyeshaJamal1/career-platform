import { config } from "../config";
import { query } from "../db";
import { Trace } from "../ai/trace";
import { syncKnowledge } from "../indexer";
import { classifyJob, type CareerMatcher } from "./classify";
import { extractBatch } from "./extract";
import { fetchAdzuna, fetchArbeitnow, fetchRemotive, type RawJob } from "./sources";

export interface PipelineOptions {
  trigger?: string;
  fetch?: boolean;
  maxProcess?: number;
  batchSize?: number;
  userId?: number | null;
  deadlineMs?: number; // stop extracting after this long so serverless functions don't time out
  fetchers?: { arbeitnow?: () => Promise<RawJob[]>; remotive?: () => Promise<RawJob[]>; adzuna?: (term: string, slug: string) => Promise<RawJob[]> };
}

/**
 * Industry requirements tracker:
 *  1. ingest public job postings from allowed APIs
 *  2. classify each posting into a career path
 *  3. extract required skills/tools/qualifications (LLM, with dictionary fallback)
 *  4. refresh the RAG knowledge base with the new demand summaries
 */
export async function runPipeline(opts: PipelineOptions = {}) {
  const { trigger = "manual", fetch: doFetch = true, maxProcess = 40, batchSize = 6, deadlineMs = 40000 } = opts;
  const started = Date.now();
  const f = { arbeitnow: fetchArbeitnow, remotive: fetchRemotive, adzuna: fetchAdzuna, ...opts.fetchers };
  const [run] = await query<{ id: number }>(`INSERT INTO pipeline_runs (trigger) VALUES ($1) RETURNING id`, [trigger]);
  const trace = new Trace("pipeline", "industry-tracker", opts.userId ?? null, { trigger, maxProcess });
  const stats: Record<string, unknown> = { fetched: {}, inserted: 0, unclassified: 0, processed: 0, skills: 0, errors: [] as string[] };
  try {
    const careers = await query<CareerMatcher & { search_terms: string[] }>(`SELECT id, slug, title_keywords, search_terms FROM careers`);

    if (doFetch) {
      const raw: RawJob[] = [];
      const tryFetch = async (name: string, fn: () => Promise<RawJob[]>) => {
        try {
          const jobs = await trace.step("fetch", name, null, fn, (r) => ({ count: r.length }));
          (stats.fetched as any)[name] = ((stats.fetched as any)[name] ?? 0) + jobs.length;
          raw.push(...jobs);
        } catch (e) {
          (stats.errors as string[]).push(`${name}: ${String(e).slice(0, 200)}`);
        }
      };
      await tryFetch("arbeitnow", () => f.arbeitnow());
      await tryFetch("remotive", () => f.remotive());
      if (config.adzunaId || opts.fetchers?.adzuna) {
        for (const c of careers) for (const term of c.search_terms.slice(0, 1)) await tryFetch("adzuna", () => f.adzuna(term, c.slug));
      }

      for (const j of raw) {
        const careerId = classifyJob(j.title, j.tags, careers, j.hint);
        if (!careerId) { (stats.unclassified as number)++; continue; }
        const r = await query(
          `INSERT INTO job_postings (source, external_id, career_id, title, company, location, url, description, tags, posted_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT (source, external_id) DO NOTHING RETURNING id`,
          [j.source, j.externalId, careerId, j.title.slice(0, 300), j.company.slice(0, 200), j.location.slice(0, 200), j.url,
            j.description.slice(0, 8000), j.tags.slice(0, 20), j.postedAt],
        );
        if (r.length) (stats.inserted as number)++;
      }
    }

    // Process a balanced slice so every career gets data even on small runs.
    const pending = await query<{ id: number; title: string; description: string; career_id: number }>(
      `SELECT id, title, description, career_id FROM (
         SELECT id, title, description, career_id, row_number() OVER (PARTITION BY career_id ORDER BY coalesce(posted_at, fetched_at) DESC) AS rn
         FROM job_postings WHERE processed_at IS NULL) t
       ORDER BY rn, career_id LIMIT $1`,
      [maxProcess],
    );
    for (let i = 0; i < pending.length; i += batchSize) {
      if (Date.now() - started > deadlineMs) { (stats.errors as string[]).push("time budget reached; run again to continue"); break; }
      const batch = pending.slice(i, i + batchSize);
      let extracted;
      try {
        extracted = await trace.step("llm", "extract-requirements", { jobs: batch.map((b) => b.id) }, () => extractBatch(batch),
          (r) => ({ mode: r.mode, usage: r.usage, perJob: Object.fromEntries([...r.result].map(([k, v]) => [k, v.map((s) => s.name)])) }));
      } catch (e) {
        (stats.errors as string[]).push(`extract: ${String(e).slice(0, 200)}`);
        break; // most likely a rate limit; the remaining jobs are picked up next run
      }
      stats.mode = extracted.mode;
      for (const job of batch) {
        for (const s of extracted.result.get(job.id) ?? []) {
          await query(`INSERT INTO job_skills (job_id, career_id, name, category) VALUES ($1,$2,$3,$4) ON CONFLICT (job_id, name) DO NOTHING`,
            [job.id, job.career_id, s.name, s.category]);
          (stats.skills as number)++;
        }
        await query(`UPDATE job_postings SET processed_at=now() WHERE id=$1`, [job.id]);
        (stats.processed as number)++;
      }
    }
    const left = await query<{ n: string }>(`SELECT count(*)::text AS n FROM job_postings WHERE processed_at IS NULL`);
    stats.remaining = Number(left[0]?.n ?? 0);

    stats.index = await trace.step("index", "refresh-knowledge-base", null, () => syncKnowledge());
    await query(`UPDATE pipeline_runs SET finished_at=now(), status='ok', stats=$2::jsonb WHERE id=$1`, [run.id, JSON.stringify(stats)]);
    await trace.end(stats);
    return { runId: run.id, ...stats };
  } catch (e) {
    await query(`UPDATE pipeline_runs SET finished_at=now(), status='error', stats=$2::jsonb, error=$3 WHERE id=$1`,
      [run.id, JSON.stringify(stats), String(e).slice(0, 1000)]);
    await trace.end(stats, e);
    throw e;
  }
}
