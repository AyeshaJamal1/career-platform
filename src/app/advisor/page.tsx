import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { one } from "@/lib/db";
import AdvisorChat from "@/components/AdvisorChat";

export const dynamic = "force-dynamic";

export default async function Advisor() {
  const u = await currentUser();
  if (!u) redirect("/login");
  const c = await one<{ name: string }>(`SELECT c.name FROM users u JOIN careers c ON c.id=u.career_id WHERE u.id=$1`, [u.id]);
  return (
    <div className="space-y-4">
      <div><h1 className="h1">AI career advisor</h1><p className="muted mt-1">Retrieval-augmented answers: your question is embedded, the closest passages are found with vector search, and the AI answers only from them.</p></div>
      <AdvisorChat career={c?.name ?? null} />
    </div>
  );
}
