import Link from "next/link";
import { query } from "@/lib/db";
import { config } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function Explore() {
  const careers = await query<{ slug: string; name: string; icon: string; tagline: string }>(`SELECT slug, name, icon, tagline FROM careers ORDER BY id`);
  const [stats] = await query<{ resources: number; postings: number }>(
    `SELECT (SELECT count(*)::int FROM resources WHERE status='approved') AS resources, (SELECT count(*)::int FROM job_postings WHERE processed_at IS NOT NULL) AS postings`);
  const features = [
    ["🗺️", "Career roadmaps", "Step-by-step paths from first lesson to first internship, with progress tracking."],
    ["📚", "Curated free resources", "Courses, certifications and tutorials collected in one reliable place — no more scattered links."],
    ["📈", "Industry requirements tracker", "We analyse real public job postings with AI to show which skills employers actually ask for."],
    ["🤖", "AI career advisor", "Ask questions and get answers grounded in our library and job data, with sources."],
    ["🎯", "Skill-gap agent", "An AI agent compares your skills with industry demand and builds your action plan."],
    ["🗂️", "Portfolio builder", "Document projects, certificates and achievements and share a public portfolio."],
  ];
  return (
    <div className="space-y-14">
      <section className="grid items-center gap-8 md:grid-cols-2">
        <div>
          <span className="chip mb-4 bg-brand-50 text-brand-700">For students aged 15–23</span>
          <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">Start preparing for your dream career <span className="text-brand-300 glow-text">today</span>.</h1>
          <p className="mt-4 text-lg text-slate-600">{config.appName} brings roadmaps, free courses, certifications and real industry requirements into one place — then helps you track progress and build a portfolio that proves you're ready.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/signup" className="btn px-6 py-3 text-base">Get started — it's free</Link>
            <Link href="/careers" className="btn-ghost px-6 py-3 text-base">Explore careers</Link>
          </div>
          <p className="mt-4 muted">{stats?.resources ?? 0} curated resources · {stats?.postings ?? 0} job postings analysed</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {careers.map((c) => (
            <Link key={c.slug} href={`/careers/${c.slug}`} className="card transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="text-3xl">{c.icon}</div>
              <div className="mt-2 font-semibold">{c.name}</div>
              <div className="mt-1 text-xs text-slate-500">{c.tagline}</div>
            </Link>
          ))}
        </div>
      </section>
      <section>
        <h2 className="h2 mb-4">Everything in one organised space</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(([icon, title, text]) => (
            <div key={title} className="card">
              <div className="text-2xl">{icon}</div>
              <div className="mt-2 font-semibold">{title}</div>
              <p className="mt-1 text-sm text-slate-600">{text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
