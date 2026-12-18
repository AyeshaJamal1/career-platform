import { z } from "zod";
import { handler, ok, parseBody, requireUser } from "@/lib/api";
import { query } from "@/lib/db";

const Body = z.object({ status: z.enum(["saved", "completed"]).nullable() });

export const PUT = handler(async (req, ctx: { params: Promise<{ id: string }> }) => {
  const u = await requireUser();
  const id = Number((await ctx.params).id);
  const b = await parseBody(req, Body);
  if (b.status === null) await query(`DELETE FROM saved_resources WHERE user_id=$1 AND resource_id=$2`, [u.id, id]);
  else
    await query(
      `INSERT INTO saved_resources (user_id, resource_id, status) VALUES ($1,$2,$3)
       ON CONFLICT (user_id, resource_id) DO UPDATE SET status=EXCLUDED.status, updated_at=now()`, [u.id, id, b.status]);
  return ok({ ok: true });
});
