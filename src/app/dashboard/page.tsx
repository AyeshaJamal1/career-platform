import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { one, query } from "@/lib/db";
import { compareSkills, demandOrRoadmap, getStudentProfile } from "@/lib/profile";
import ProfileEditor from "@/components/ProfileEditor";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const user = await currentUser();
  if (!user) redirect("/login");
  const profile = (await getStudentProfile(user.id))!;
  const me = await one<{ bio: string; age_group: string | null; portfolio_public: boolean }>(`SELECT bio, age_group, portfolio_public FROM users WHERE id=$1`, [user.id]);
  const careers = await query<{ slug: string; name: string }>(`SELECT slug, name FROM careers ORDER BY id`);
  const saved = await query<{ title: string; url: string; status: string }>(
    `SELECT r.title, r.url, s.status FROM saved_resources s JOIN resources r ON r.id=s.resource_id WHERE s.user_id=$1 ORDER BY s.updated_at DESC LIMIT 8`, [user.id]);
  const demand = profile.career ? await demandOrRoadmap(profile.career.id) : null;
  const cmp = demand ? compareSkills(profile.skills, demand.skills, 12) : null;
  const next = profile.roadmap.filter((s) => s.status !== "done").slice(0, 3);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="h1">Hi {profile.name.split(" ")[0]} 👋</h1>
          <p className="muted mt-1">{profile.career ? <>Working towards <b>{profile.career.name}</b>.</> : "Choose a career goal below to get a personalised roadmap."}</p></div>
        <div className="flex gap-2"><Link href="/advisor" className="btn-ghost">🤖 Ask the advisor</Link><Link href="/skill-gap" className="btn">🎯 Run skill-gap analysis</Link></div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card"><div className="muted">Roadmap progress</div><div className="text-3xl font-bold">{profile.progressPct}%</div></div>
        <div className="card"><div className="muted">Industry skill coverage</div><div className="text-3xl font-bold">{cmp ? `${cmp.coverage}%` : "—"}</div>
          {demand && <div className="text-xs text-slate-500">{demand.basis === "job-postings" ? `vs. ${demand.total} real postings` : "vs. roadmap skills (no job data yet)"}</div>}</div>
        <div className="card"><div className="muted">Portfolio items</div><div className="text-3xl font-bold">{profile.portfolio.length}</div></div>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card">
          <h2 className="h2 mb-3">Your next steps</h2>
          {!profile.career ? <p className="muted">Pick a career goal first.</p> : next.length ? (
            <ol className="space-y-2">{next.map((s) => <li key={s.title} className="rounded-xl bg-slate-50 p-3"><div className="text-xs font-semibold uppercase text-brand-700">{s.stage}</div><div className="font-medium">{s.title}</div></li>)}</ol>
          ) : <p>🎉 You've completed the whole roadmap!</p>}
          {profile.career && <Link href={`/careers/${profile.career.slug}#roadmap`} className="mt-3 inline-block text-sm font-medium text-brand-300">Open full roadmap →</Link>}
        </section>
        <section className="card">
          <h2 className="h2 mb-3">Skills employers want that you haven't added yet</h2>
          {cmp ? (
            <>
              <div className="flex flex-wrap gap-1.5">{cmp.missing.slice(0, 10).map((m) => <span key={m.skill} className="chip bg-amber-950/50 text-amber-300">{m.skill}{demand?.basis === "job-postings" ? ` · ${m.share}%` : ""}</span>)}</div>
              {cmp.matched.length > 0 && <><div className="mt-4 text-sm font-medium">You already have</div><div className="mt-1 flex flex-wrap gap-1.5">{cmp.matched.map((m) => <span key={m.skill} className="chip bg-emerald-950/50 text-emerald-300">✓ {m.skill}</span>)}</div></>}
              <p className="mt-3 text-xs text-slate-500">Skills come from your profile, completed roadmap steps and portfolio items.</p>
            </>
          ) : <p className="muted">Pick a career goal first.</p>}
        </section>
        <section className="card">
          <h2 className="h2 mb-3">Profile</h2>
          <ProfileEditor careers={careers} initial={{ careerSlug: profile.career?.slug ?? null, skills: profile.declaredSkills, bio: me?.bio ?? "", ageGroup: me?.age_group ?? null, portfolioPublic: !!me?.portfolio_public }} />
        </section>
        <section className="card">
          <h2 className="h2 mb-3">Saved resources</h2>
          {saved.length ? <ul className="space-y-2 text-sm">{saved.map((s) => <li key={s.url} className="flex justify-between gap-2"><a href={s.url} target="_blank" rel="noopener noreferrer" className="hover:text-brand-300">{s.title} ↗</a><span className="chip">{s.status}</span></li>)}</ul>
            : <p className="muted">Save resources from the <Link href="/resources" className="text-brand-300">library</Link> to see them here.</p>}
        </section>
      </div>
    </div>
  );
}
