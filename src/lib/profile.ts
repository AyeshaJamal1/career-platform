import { one, query } from "./db";
import { careerDemand, type SkillDemand } from "./insights";

export async function getStudentProfile(userId: number) {
  const u = await one<{ id: number; name: string; age_group: string | null; bio: string; skills: string[]; career_id: number | null; slug: string | null; career: string | null }>(
    `SELECT u.id, u.name, u.age_group, u.bio, u.skills, u.career_id, c.slug, c.name AS career
     FROM users u LEFT JOIN careers c ON c.id=u.career_id WHERE u.id=$1`, [userId]);
  if (!u) return null;
  const steps = u.career_id
    ? await query<{ id: number; stage: string; title: string; skills: string[]; status: string | null }>(
        `SELECT s.id, s.stage, s.title, s.skills, p.status FROM roadmap_steps s
         LEFT JOIN user_progress p ON p.step_id=s.id AND p.user_id=$1 WHERE s.career_id=$2 ORDER BY s.position`, [userId, u.career_id])
    : [];
  const portfolio = await query<{ kind: string; title: string; skills: string[] }>(
    `SELECT kind, title, skills FROM portfolio_items WHERE user_id=$1 ORDER BY created_at DESC`, [userId]);
  const owned = new Set<string>();
  for (const s of u.skills) owned.add(s.trim());
  for (const s of steps.filter((x) => x.status === "done")) s.skills.forEach((k) => owned.add(k));
  for (const p of portfolio) p.skills.forEach((k) => owned.add(k.trim()));
  const done = steps.filter((s) => s.status === "done").length;
  return {
    name: u.name,
    ageGroup: u.age_group,
    career: u.career_id ? { id: u.career_id, slug: u.slug!, name: u.career! } : null,
    declaredSkills: u.skills,
    roadmap: steps.map((s) => ({ title: s.title, stage: s.stage, status: s.status ?? "not_started", skills: s.skills })),
    progressPct: steps.length ? Math.round((done / steps.length) * 100) : 0,
    portfolio,
    skills: [...owned].filter(Boolean),
  };
}

export function compareSkills(owned: string[], demand: SkillDemand[], top = 15) {
  const have = new Set(owned.map((s) => s.toLowerCase()));
  const targets = demand.filter((d) => d.category === "skill" || d.category === "tool").slice(0, top);
  const matched = targets.filter((t) => have.has(t.name.toLowerCase()));
  const missing = targets.filter((t) => !have.has(t.name.toLowerCase()));
  const total = targets.reduce((s, t) => s + t.share, 0);
  const got = matched.reduce((s, t) => s + t.share, 0);
  return {
    coverage: total ? Math.round((got / total) * 100) : 0,
    matched: matched.map((m) => ({ skill: m.name, share: Math.round(m.share * 100) })),
    missing: missing.map((m) => ({ skill: m.name, share: Math.round(m.share * 100) })),
  };
}

export async function demandOrRoadmap(careerId: number) {
  const d = await careerDemand(careerId, 40);
  if (d.total > 0) return { basis: "job-postings" as const, total: d.total, lastUpdated: d.lastUpdated, skills: d.skills };
  // No job data yet: fall back to the curated roadmap skills so the feature still works.
  const steps = await query<{ skills: string[] }>(`SELECT skills FROM roadmap_steps WHERE career_id=$1`, [careerId]);
  const all = [...new Set(steps.flatMap((s) => s.skills))];
  return { basis: "roadmap" as const, total: 0, lastUpdated: null, skills: all.map((name) => ({ name, category: "skill", postings: 0, share: 1 / all.length })) };
}
