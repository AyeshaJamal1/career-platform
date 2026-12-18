import { currentEmbedModel } from "./config";
import { query, toVector } from "./db";
import { embedDocuments } from "./ai/embeddings";
import { careerDemand, demandSummaryText } from "./insights";

async function upsertChunk(c: { type: string; key: string; careerId: number | null; title: string; url: string | null; content: string }) {
  await query(
    `INSERT INTO knowledge_chunks (source_type, source_key, career_id, title, url, content)
     VALUES ($1,$2,$3,$4,$5,$6)
     ON CONFLICT (source_type, source_key) DO UPDATE SET
       career_id=EXCLUDED.career_id, title=EXCLUDED.title, url=EXCLUDED.url, content=EXCLUDED.content, updated_at=now(),
       embedding = CASE WHEN knowledge_chunks.content = EXCLUDED.content THEN knowledge_chunks.embedding ELSE NULL END`,
    [c.type, c.key, c.careerId, c.title, c.url, c.content],
  );
}

/** Rebuilds the RAG knowledge base from careers, roadmaps, approved resources and job-market insights. */
export async function syncKnowledge() {
  const careers = await query<{ id: number; slug: string; name: string; description: string; tagline: string }>(
    `SELECT id, slug, name, description, tagline FROM careers`,
  );
  for (const c of careers) {
    await upsertChunk({ type: "career", key: c.slug, careerId: c.id, title: `${c.name}: career overview`, url: `/careers/${c.slug}`,
      content: `${c.name} career overview. ${c.tagline} ${c.description}` });
    const steps = await query<{ stage: string; title: string; description: string; skills: string[] }>(
      `SELECT stage, title, description, skills FROM roadmap_steps WHERE career_id=$1 ORDER BY position`, [c.id]);
    const stages = [...new Set(steps.map((s) => s.stage))];
    for (const st of stages) {
      const body = steps.filter((s) => s.stage === st)
        .map((s) => `${s.title}: ${s.description} (skills: ${s.skills.join(", ")})`).join(" ");
      await upsertChunk({ type: "roadmap", key: `${c.slug}:${st}`, careerId: c.id, title: `${c.name} roadmap — ${st}`,
        url: `/careers/${c.slug}#roadmap`, content: `${c.name} roadmap, stage "${st}". ${body}` });
    }
    const d = await careerDemand(c.id);
    const text = demandSummaryText(c.name, d);
    if (text) await upsertChunk({ type: "insight", key: c.slug, careerId: c.id, title: `${c.name}: what employers ask for`,
      url: `/insights?career=${c.slug}`, content: text });
  }
  const res = await query<{ id: number; career_id: number | null; title: string; url: string; type: string; provider: string; level: string; is_free: boolean; description: string; tags: string[]; career: string | null }>(
    `SELECT r.*, c.name AS career FROM resources r LEFT JOIN careers c ON c.id=r.career_id WHERE r.status='approved'`);
  for (const r of res) {
    await upsertChunk({ type: "resource", key: String(r.id), careerId: r.career_id, title: r.title, url: r.url,
      content: `${r.title} (${r.type} by ${r.provider}, ${r.level}, ${r.is_free ? "free" : "paid or partly paid"}). Career: ${r.career ?? "all careers"}. ${r.description} Tags: ${r.tags.join(", ")}.` });
  }
  await query(`DELETE FROM knowledge_chunks WHERE source_type='resource' AND source_key NOT IN (SELECT id::text FROM resources WHERE status='approved')`);
  return embedPending();
}

/** Embeds every chunk that has no embedding yet (or was embedded with a different model). */
export async function embedPending(limit = 500) {
  const model = currentEmbedModel();
  const rows = await query<{ id: number; title: string; content: string }>(
    `SELECT id, title, content FROM knowledge_chunks WHERE embedding IS NULL OR embedding_model IS DISTINCT FROM $1 ORDER BY id LIMIT $2`,
    [model, limit],
  );
  if (!rows.length) return { embedded: 0, model };
  const { vectors } = await embedDocuments(rows.map((r) => `${r.title}\n${r.content}`));
  for (let i = 0; i < rows.length; i++) {
    await query(`UPDATE knowledge_chunks SET embedding=$1::vector, embedding_model=$2 WHERE id=$3`, [toVector(vectors[i]), model, rows[i].id]);
  }
  return { embedded: rows.length, model };
}

export interface Retrieved {
  id: number;
  source_type: string;
  source_key: string;
  title: string;
  url: string | null;
  content: string;
  career_id: number | null;
  score: number;
}

export async function retrieve(vector: number[], model: string, k = 6, filter?: { sourceType?: string; careerId?: number }, healed = false): Promise<Retrieved[]> {
  const params: unknown[] = [toVector(vector), model, k];
  let where = `embedding IS NOT NULL AND embedding_model = $2`;
  if (filter?.sourceType) { params.push(filter.sourceType); where += ` AND source_type = $${params.length}`; }
  if (filter?.careerId) { params.push(filter.careerId); where += ` AND (career_id = $${params.length} OR career_id IS NULL)`; }
  const rows = await query<Retrieved & { score: string }>(
    `SELECT id, source_type, source_key, title, url, content, career_id, 1 - (embedding <=> $1::vector) AS score
     FROM knowledge_chunks WHERE ${where} ORDER BY embedding <=> $1::vector LIMIT $3`,
    params,
  );
  if (!rows.length && !healed) {
    // Self-healing: if the index was never built for the current embedding model, build it once and retry.
    const any = await query(`SELECT 1 FROM knowledge_chunks WHERE embedding_model = $1 LIMIT 1`, [model]);
    if (!any.length) {
      await syncKnowledge();
      return retrieve(vector, model, k, filter, true);
    }
  }
  return rows.map((r) => ({ ...r, score: Number(r.score) }));
}
