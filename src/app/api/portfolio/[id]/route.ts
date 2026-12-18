import { handler, HttpError, ok, parseBody, requireUser } from "@/lib/api";
import { query } from "@/lib/db";
import { PortfolioItem as Item } from "@/lib/schemas";

export const PATCH = handler(async (req, ctx: { params: Promise<{ id: string }> }) => {
  const u = await requireUser();
  const id = Number((await ctx.params).id);
  const b = await parseBody(req, Item);
  // Ownership check is part of the WHERE clause: users can only edit their own items.
  const r = await query(
    `UPDATE portfolio_items SET kind=$3, title=$4, description=$5, url=$6, skills=$7, achieved_on=$8 WHERE id=$1 AND user_id=$2 RETURNING id`,
    [id, u.id, b.kind, b.title, b.description, b.url ?? null, [...new Set(b.skills)], b.achievedOn ?? null]);
  if (!r.length) throw new HttpError(404, "Not found");
  return ok({ ok: true });
});

export const DELETE = handler(async (_req, ctx: { params: Promise<{ id: string }> }) => {
  const u = await requireUser();
  const id = Number((await ctx.params).id);
  const r = await query(`DELETE FROM portfolio_items WHERE id=$1 AND user_id=$2 RETURNING id`, [id, u.id]);
  if (!r.length) throw new HttpError(404, "Not found");
  return ok({ ok: true });
});
