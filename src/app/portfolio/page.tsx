import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { one, query } from "@/lib/db";
import PortfolioManager, { type Item } from "@/components/PortfolioManager";

export const dynamic = "force-dynamic";

export default async function Portfolio() {
  const u = await currentUser();
  if (!u) redirect("/login");
  const items = await query<Item>(`SELECT id, kind, title, description, url, skills, achieved_on::text FROM portfolio_items WHERE user_id=$1 ORDER BY coalesce(achieved_on, created_at::date) DESC, id DESC`, [u.id]);
  const me = await one<{ portfolio_public: boolean }>(`SELECT portfolio_public FROM users WHERE id=$1`, [u.id]);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div><h1 className="h1">My portfolio</h1><p className="muted mt-1">Document what you build and achieve. Skills you list here count towards your industry readiness.</p></div>
        {me?.portfolio_public ? <Link href={`/u/${u.id}`} className="btn-ghost">View public page ↗</Link> : <span className="muted">Private — make it public from your dashboard profile.</span>}
      </div>
      <PortfolioManager initial={items} />
    </div>
  );
}
