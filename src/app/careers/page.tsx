import Link from "next/link";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function Careers() {
  const careers = await query<{ slug: string; name: string; icon: string; tagline: string; resources: number; postings: number; steps: number }>(
    `SELECT c.slug, c.name, c.icon, c.tagline,
      (SELECT count(*)::int FROM resources r WHERE r.career_id=c.id AND r.status='approved') AS resources,
      (SELECT count(*)::int FROM job_postings j WHERE j.career_id=c.id AND j.processed_at IS NOT NULL) AS postings,
      (SELECT count(*)::int FROM roadmap_steps s WHERE s.career_id=c.id) AS steps
     FROM careers c ORDER BY c.id`);
  return (
    <div className="space-y-6">
      <div><h1 className="h1">Explore career paths</h1><p className="muted mt-1">Pick a field to see its roadmap, curated resources and what employers are asking for right now.</p></div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {careers.map((c) => (
          <Link key={c.slug} href={`/careers/${c.slug}`} className="card transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="text-4xl">{c.icon}</div>
            <h2 className="mt-3 text-lg font-semibold">{c.name}</h2>
            <p className="mt-1 text-sm text-slate-600">{c.tagline}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="chip">{c.steps} roadmap steps</span>
              <span className="chip">{c.resources} resources</span>
              <span className="chip">{c.postings} postings analysed</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
