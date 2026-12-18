import { notFound } from "next/navigation";
import { one, query } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function PublicPortfolio({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  // Only portfolios the student chose to make public are visible. No email or age is shown.
  const u = await one<{ name: string; bio: string; career: string | null; icon: string | null }>(
    `SELECT u.name, u.bio, c.name AS career, c.icon FROM users u LEFT JOIN careers c ON c.id=u.career_id WHERE u.id=$1 AND u.portfolio_public`, [id]);
  if (!u) notFound();
  const items = await query<{ kind: string; title: string; description: string; url: string | null; skills: string[]; achieved_on: string | null }>(
    `SELECT kind, title, description, url, skills, achieved_on::text FROM portfolio_items WHERE user_id=$1 ORDER BY coalesce(achieved_on, created_at::date) DESC`, [id]);
  const skills = [...new Set(items.flatMap((i) => i.skills))];
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="card">
        <h1 className="h1">{u.name}</h1>
        {u.career && <p className="mt-1 font-medium text-brand-700">{u.icon} Aspiring {u.career}</p>}
        {u.bio && <p className="mt-3 text-slate-600">{u.bio}</p>}
        {skills.length > 0 && <div className="mt-3 flex flex-wrap gap-1">{skills.map((s) => <span key={s} className="chip bg-brand-50 text-brand-700">{s}</span>)}</div>}
      </div>
      {items.map((i, n) => (
        <div key={n} className="card">
          <div className="text-xs uppercase text-slate-500">{i.kind}{i.achieved_on ? ` · ${i.achieved_on}` : ""}</div>
          <h2 className="font-semibold">{i.url ? <a href={i.url} target="_blank" rel="noopener noreferrer nofollow" className="hover:text-brand-300">{i.title} ↗</a> : i.title}</h2>
          {i.description && <p className="mt-1 text-sm text-slate-600">{i.description}</p>}
        </div>
      ))}
    </div>
  );
}
