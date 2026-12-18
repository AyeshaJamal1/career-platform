import { handler, ok } from "@/lib/api";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

export const GET = handler(async () => {
  const careers = await query(
    `SELECT c.slug, c.name, c.icon, c.tagline,
       (SELECT count(*)::int FROM resources r WHERE r.career_id=c.id AND r.status='approved') AS resources,
       (SELECT count(*)::int FROM job_postings j WHERE j.career_id=c.id AND j.processed_at IS NOT NULL) AS postings_analysed
     FROM careers c ORDER BY c.id`);
  return ok({ careers });
});
