import { handler, HttpError, ok } from "@/lib/api";
import { one, query } from "@/lib/db";

export const dynamic = "force-dynamic";

export const GET = handler(async (_req, ctx: { params: Promise<{ slug: string }> }) => {
  const { slug } = await ctx.params;
  const career = await one(`SELECT id, slug, name, icon, tagline, description FROM careers WHERE slug=$1`, [slug]);
  if (!career) throw new HttpError(404, "Career not found");
  const roadmap = await query(`SELECT id, stage, position, title, description, skills FROM roadmap_steps WHERE career_id=$1 ORDER BY position`, [career.id]);
  const resources = await query(`SELECT id, title, url, type, provider, level, is_free, description FROM resources WHERE (career_id=$1 OR career_id IS NULL) AND status='approved' ORDER BY career_id NULLS LAST, id`, [career.id]);
  return ok({ career, roadmap, resources });
});
