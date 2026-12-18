import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { query } from "@/lib/db";
import AdminPanel from "@/components/AdminPanel";

export const dynamic = "force-dynamic";

export default async function Admin() {
  const u = await currentUser();
  if (!u || u.role !== "admin") redirect("/dashboard");
  const pending = await query<{ id: number; title: string; url: string; type: string; career: string | null; submitter: string | null }>(
    `SELECT r.id, r.title, r.url, r.type, c.name AS career, u.name AS submitter FROM resources r
     LEFT JOIN careers c ON c.id=r.career_id LEFT JOIN users u ON u.id=r.submitted_by WHERE r.status='pending' ORDER BY r.id`);
  return (
    <div className="space-y-4">
      <div><h1 className="h1">Admin panel</h1><p className="muted mt-1">Run the job pipeline, moderate the library and inspect every AI call.</p></div>
      <AdminPanel pending={pending} />
    </div>
  );
}
