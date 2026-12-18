import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { one } from "@/lib/db";
import SkillGapRunner from "@/components/SkillGapRunner";

export const dynamic = "force-dynamic";

export default async function SkillGap() {
  const u = await currentUser();
  if (!u) redirect("/login");
  const me = await one<{ career_id: number | null }>(`SELECT career_id FROM users WHERE id=$1`, [u.id]);
  return (
    <div className="space-y-4">
      <div><h1 className="h1">Skill-gap agent</h1><p className="muted mt-1 max-w-3xl">An AI agent reads your profile, roadmap progress and portfolio, checks live industry demand, compares the two, searches the library for the best resources for your gaps, and writes you a plan. Every step is logged as a trace.</p></div>
      <SkillGapRunner hasCareer={!!me?.career_id} />
    </div>
  );
}
