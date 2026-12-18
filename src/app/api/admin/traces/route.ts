import { handler, ok, requireAdmin } from "@/lib/api";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

export const GET = handler(async (req) => {
  await requireAdmin();
  const kind = new URL(req.url).searchParams.get("kind");
  const traces = await query(
    `SELECT t.id, t.kind, t.name, t.model, t.input, t.output, t.steps, t.latency_ms, t.status, t.error, t.created_at, u.email AS user_email
     FROM ai_traces t LEFT JOIN users u ON u.id=t.user_id ${kind ? "WHERE t.kind=$1" : ""} ORDER BY t.id DESC LIMIT 50`,
    kind ? [kind] : []);
  return ok({ traces });
});
