import { z } from "zod";
import { handler, HttpError, ok, parseBody, requireUser } from "@/lib/api";
import { one, query } from "@/lib/db";

export const dynamic = "force-dynamic";

export const GET = handler(async () => {
  const u = await requireUser();
  const progress = await query(`SELECT step_id, status, updated_at FROM user_progress WHERE user_id=$1`, [u.id]);
  const saved = await query(`SELECT resource_id, status FROM saved_resources WHERE user_id=$1`, [u.id]);
  return ok({ progress, saved });
});

const Body = z.object({ stepId: z.number().int().positive(), status: z.enum(["in_progress", "done"]).nullable() });

export const PUT = handler(async (req) => {
  const u = await requireUser();
  const b = await parseBody(req, Body);
  if (!(await one(`SELECT 1 FROM roadmap_steps WHERE id=$1`, [b.stepId]))) throw new HttpError(404, "Unknown step");
  if (b.status === null) await query(`DELETE FROM user_progress WHERE user_id=$1 AND step_id=$2`, [u.id, b.stepId]);
  else
    await query(
      `INSERT INTO user_progress (user_id, step_id, status) VALUES ($1,$2,$3)
       ON CONFLICT (user_id, step_id) DO UPDATE SET status=EXCLUDED.status, updated_at=now()`, [u.id, b.stepId, b.status]);
  return ok({ ok: true });
});
