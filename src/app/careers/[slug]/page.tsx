import Link from "next/link";
import { notFound } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { one, query } from "@/lib/db";
import { careerDemand } from "@/lib/insights";
import BarList from "@/components/BarList";
import RoadmapChecklist from "@/components/RoadmapChecklist";
import ResourceCard from "@/components/ResourceCard";
import ChooseCareerButton from "@/components/ChooseCareerButton";

export const dynamic = "force-dynamic";

export default async function CareerPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = await one<{ id: number; slug: string; name: string; icon: string; tagline: string; description: string }>(`SELECT * FROM careers WHERE slug=$1`, [slug]);
  if (!c) notFound();
  const user = await currentUser();
  const steps = await query<{ id: number; stage: string; title: string; description: string; skills: string[] }>(`SELECT id, stage, title, description, skills FROM roadmap_steps WHERE career_id=$1 ORDER BY position`, [c.id]);
  const resources = await query(`SELECT r.*, c.name AS career FROM resources r LEFT JOIN careers c ON c.id=r.career_id WHERE (r.career_id=$1 OR r.career_id IS NULL) AND r.status='approved' ORDER BY r.career_id NULLS LAST, r.id`, [c.id]);
  const progress = user ? await query<{ step_id: number; status: "in_progress" | "done" }>(`SELECT step_id, status FROM user_progress WHERE user_id=$1`, [user.id]) : [];
  const saved = user ? await query<{ resource_id: number; status: "saved" | "completed" }>(`SELECT resource_id, status FROM saved_resources WHERE user_id=$1`, [user.id]) : [];
  const me = user ? await one<{ career_id: number | null }>(`SELECT career_id FROM users WHERE id=$1`, [user.id]) : null;
  const demand = await careerDemand(c.id, 10);
  const savedMap = new Map(saved.map((s) => [s.resource_id, s.status]));
  return (
    <div className="space-y-8">
      <div className="card flex flex-wrap items-start gap-5">
        <div className="text-6xl">{c.icon}</div>
        <div className="min-w-0 flex-1">
          <h1 className="h1">{c.name}</h1>
          <p className="mt-1 font-medium text-brand-700">{c.tagline}</p>
          <p className="mt-3 text-slate-600">{c.description}</p>
        </div>
        {user ? <ChooseCareerButton slug={c.slug} current={me?.career_id === c.id} /> : <Link href="/signup" className="btn">Sign up to track progress</Link>}
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <section id="roadmap" className="card lg:col-span-2">
          <h2 className="h2 mb-4">Roadmap</h2>
          <RoadmapChecklist steps={steps} initial={Object.fromEntries(progress.map((p) => [p.step_id, p.status]))} loggedIn={!!user} />
        </section>
        <section className="card h-fit">
          <h2 className="h2">What employers ask for</h2>
          <p className="muted mb-4">{demand.total ? `From ${demand.total} recent job postings analysed by AI.` : "The industry tracker hasn't analysed postings for this field yet."}</p>
          <BarList items={demand.skills.map((s) => ({ label: s.name, value: s.share, hint: `${Math.round(s.share * 100)}%` }))} max={1} />
          <Link href={`/insights?career=${c.slug}`} className="mt-4 inline-block text-sm font-medium text-brand-300">Full industry breakdown →</Link>
        </section>
      </div>
      <section>
        <h2 className="h2 mb-4">Curated resources</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {resources.map((r: any) => <ResourceCard key={r.id} r={r} saved={savedMap.get(r.id)} loggedIn={!!user} />)}
        </div>
      </section>
    </div>
  );
}
