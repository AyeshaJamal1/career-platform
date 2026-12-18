import { query } from "./db";
import { embedQuery } from "./ai/embeddings";
import { retrieve } from "./indexer";

export interface ResourceFilter {
  career?: string;
  type?: string;
  level?: string;
  free?: boolean;
  q?: string;
}

export async function listResources(f: ResourceFilter) {
  const params: unknown[] = [];
  const where = [`r.status='approved'`];
  if (f.career) { params.push(f.career); where.push(`(c.slug=$${params.length} OR r.career_id IS NULL)`); }
  if (f.type) { params.push(f.type); where.push(`r.type=$${params.length}`); }
  if (f.level) { params.push(f.level); where.push(`r.level=$${params.length}`); }
  if (f.free) where.push(`r.is_free`);
  const rows = await query<{ id: number; title: string; url: string; type: string; provider: string; level: string; is_free: boolean; description: string; career: string | null; career_slug: string | null }>(
    `SELECT r.id, r.title, r.url, r.type, r.provider, r.level, r.is_free, r.description, c.name AS career, c.slug AS career_slug
     FROM resources r LEFT JOIN careers c ON c.id=r.career_id WHERE ${where.join(" AND ")} ORDER BY c.id NULLS FIRST, r.id`,
    params,
  );
  if (!f.q?.trim()) return { results: rows.map((r) => ({ ...r, score: null as number | null })), semantic: false };
  // Semantic search: rank by vector similarity, keep the SQL filters.
  const { vector, model } = await embedQuery(f.q.trim());
  const hits = await retrieve(vector, model, 40, { sourceType: "resource" });
  const byKey = new Map(hits.map((h) => [Number(h.source_key), h.score]));
  const results = rows
    .filter((r) => byKey.has(r.id))
    .map((r) => ({ ...r, score: byKey.get(r.id)! as number | null }))
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
    .slice(0, 15);
  return { results, semantic: true };
}
