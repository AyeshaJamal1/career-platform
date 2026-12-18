import { one, query } from "./db";

export interface SkillDemand {
  name: string;
  category: string;
  postings: number;
  share: number; // 0..1 share of analysed postings mentioning the skill
}

export async function careerDemand(careerId: number, limit = 30) {
  const totalRow = await one<{ n: string; last: string | null }>(
    `SELECT count(*)::text AS n, max(processed_at)::text AS last FROM job_postings WHERE career_id=$1 AND processed_at IS NOT NULL`,
    [careerId],
  );
  const total = Number(totalRow?.n ?? 0);
  const rows = await query<{ name: string; category: string; n: string }>(
    `SELECT name, category, count(DISTINCT job_id)::text AS n FROM job_skills WHERE career_id=$1
     GROUP BY name, category ORDER BY count(DISTINCT job_id) DESC, name LIMIT $2`,
    [careerId, limit],
  );
  const skills: SkillDemand[] = rows.map((r) => ({
    name: r.name,
    category: r.category,
    postings: Number(r.n),
    share: total ? Number(r.n) / total : 0,
  }));
  return { total, lastUpdated: totalRow?.last ?? null, skills };
}

export async function recentPostings(careerId: number, limit = 10) {
  return query<{ id: number; title: string; company: string; location: string; url: string; source: string; posted_at: string | null }>(
    `SELECT id, title, company, location, url, source, posted_at::text FROM job_postings
     WHERE career_id=$1 ORDER BY coalesce(posted_at, fetched_at) DESC LIMIT $2`,
    [careerId, limit],
  );
}

export async function sourceBreakdown(careerId: number) {
  return query<{ source: string; n: string }>(
    `SELECT source, count(*)::text AS n FROM job_postings WHERE career_id=$1 GROUP BY source ORDER BY 2 DESC`,
    [careerId],
  );
}

export function demandSummaryText(careerName: string, d: Awaited<ReturnType<typeof careerDemand>>) {
  if (!d.total) return "";
  const pct = (s: SkillDemand) => `${s.name} (${Math.round(s.share * 100)}%)`;
  const by = (c: string) => d.skills.filter((s) => s.category === c).slice(0, 10).map(pct).join(", ") || "none detected";
  return `Industry demand for ${careerName}, based on ${d.total} recent public job postings analysed by the industry requirements tracker (last updated ${d.lastUpdated?.slice(0, 10)}). Percentages show the share of postings that mention each item. Most requested technical skills: ${by("skill")}. Most requested tools: ${by("tool")}. Qualifications asked for: ${by("qualification")}. Soft skills and languages: ${by("soft_skill")}.`;
}
