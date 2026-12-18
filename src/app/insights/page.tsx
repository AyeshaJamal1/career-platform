import Link from "next/link";
import { one, query } from "@/lib/db";
import { careerDemand, recentPostings, sourceBreakdown } from "@/lib/insights";
import BarList from "@/components/BarList";

export const dynamic = "force-dynamic";

const CAT: Record<string, string> = { skill: "Technical skills", tool: "Tools & software", qualification: "Qualifications", soft_skill: "Soft skills & languages" };

export default async function Insights({ searchParams }: { searchParams: Promise<{ career?: string }> }) {
  const sp = await searchParams;
  const careers = await query<{ id: number; slug: string; name: string; icon: string }>(`SELECT id, slug, name, icon FROM careers ORDER BY id`);
  const c = careers.find((x) => x.slug === sp.career) ?? careers[0];
  const [demand, postings, sources] = await Promise.all([careerDemand(c.id, 60), recentPostings(c.id, 8), sourceBreakdown(c.id)]);
  const lastRun = await one<{ finished_at: string }>(`SELECT finished_at::text FROM pipeline_runs WHERE status='ok' ORDER BY id DESC LIMIT 1`);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="h1">Industry requirements tracker</h1>
        <p className="muted mt-1 max-w-3xl">We collect public job postings from job-board APIs that allow it (Arbeitnow, Remotive, Adzuna), use AI to pull out the skills, tools and qualifications each one asks for, and count how often each appears. Updated automatically every week.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {careers.map((x) => (
          <Link key={x.slug} href={`/insights?career=${x.slug}`} className={x.id === c.id ? "btn" : "btn-ghost"}>{x.icon} {x.name}</Link>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card"><div className="muted">Postings analysed</div><div className="text-3xl font-bold">{demand.total}</div></div>
        <div className="card"><div className="muted">Distinct requirements found</div><div className="text-3xl font-bold">{demand.skills.length}</div></div>
        <div className="card"><div className="muted">Last update</div><div className="text-lg font-semibold">{(demand.lastUpdated ?? lastRun?.finished_at)?.slice(0, 16).replace("T", " ") ?? "Not run yet"}</div></div>
      </div>
      {!demand.total ? (
        <div className="card text-slate-600">No postings have been analysed for {c.name} yet. An admin can run the tracker from the admin panel, and it also runs weekly on its own.</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {Object.entries(CAT).map(([k, label]) => {
            const items = demand.skills.filter((s) => s.category === k).slice(0, 10);
            return (
              <section key={k} className="card">
                <h2 className="mb-3 font-semibold">{label}</h2>
                <BarList items={items.map((s) => ({ label: s.name, value: s.share, hint: `${Math.round(s.share * 100)}% of postings` }))} max={1} />
              </section>
            );
          })}
        </div>
      )}
      {postings.length > 0 && (
        <section className="card">
          <h2 className="mb-3 font-semibold">Latest postings in this field</h2>
          <ul className="divide-y divide-slate-100 text-sm">
            {postings.map((p) => (
              <li key={p.id} className="flex flex-wrap justify-between gap-2 py-2">
                <a href={p.url} target="_blank" rel="noopener noreferrer" className="font-medium hover:text-brand-600">{p.title} ↗</a>
                <span className="text-slate-500">{p.company} · {p.location} · <span className="chip">{p.source}</span></span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-slate-400">Sources: {sources.map((s) => `${s.source} (${s.n})`).join(", ")}. Listings link back to the original job boards; we analyse them but never repost them.</p>
        </section>
      )}
    </div>
  );
}
