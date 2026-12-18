import { currentUser } from "@/lib/auth";
import { query } from "@/lib/db";
import ResourceExplorer from "@/components/ResourceExplorer";

export const dynamic = "force-dynamic";

export default async function Resources() {
  const user = await currentUser();
  const careers = await query<{ slug: string; name: string }>(`SELECT slug, name FROM careers ORDER BY id`);
  const saved = user ? await query<{ resource_id: number; status: "saved" | "completed" }>(`SELECT resource_id, status FROM saved_resources WHERE user_id=$1`, [user.id]) : [];
  return (
    <div className="space-y-4">
      <div><h1 className="h1">Resource library</h1><p className="muted mt-1">Hand-picked courses, certifications, tutorials and tools. Search in plain words — results are matched by meaning using AI embeddings.</p></div>
      <ResourceExplorer careers={careers} loggedIn={!!user} saved={Object.fromEntries(saved.map((s) => [s.resource_id, s.status]))} />
    </div>
  );
}
