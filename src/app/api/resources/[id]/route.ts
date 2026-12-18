import { z } from "zod";
import { handler, HttpError, ok, parseBody, requireAdmin } from "@/lib/api";
import { query } from "@/lib/db";
import { syncKnowledge } from "@/lib/indexer";

const Body = z.object({
  status: z.enum(["approved", "pending"]).optional(),
  title: z.string().trim().min(3).max(150).optional(),
  description: z.string().trim().max(600).optional(),
});

export const PATCH = handler(async (req, ctx: { params: Promise<{ id: string }> }) => {
  await requireAdmin();
  const id = Number((await ctx.params).id);
  const b = await parseBody(req, Body);
  const r = await query(
    `UPDATE resources SET status=coalesce($2,status), title=coalesce($3,title), description=coalesce($4,description) WHERE id=$1 RETURNING id`,
    [id, b.status ?? null, b.title ?? null, b.description ?? null]);
  if (!r.length) throw new HttpError(404, "Not found");
  await syncKnowledge().catch((e) => console.error(e));
  return ok({ ok: true });
});

export const DELETE = handler(async (_req, ctx: { params: Promise<{ id: string }> }) => {
  await requireAdmin();
  const id = Number((await ctx.params).id);
  await query(`DELETE FROM resources WHERE id=$1`, [id]);
  await query(`DELETE FROM knowledge_chunks WHERE source_type='resource' AND source_key=$1`, [String(id)]);
  return ok({ ok: true });
});
