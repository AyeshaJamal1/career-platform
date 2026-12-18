import { z } from "zod";
import { handler, ok, requireAdmin } from "@/lib/api";
import { runPipeline } from "@/lib/pipeline/run";

export const maxDuration = 60;

const Body = z.object({ fetch: z.boolean().default(true), maxProcess: z.number().int().min(1).max(100).default(40) });

export const POST = handler(async (req) => {
  const u = await requireAdmin();
  const b = Body.parse(await req.json().catch(() => ({})));
  const r = await runPipeline({ trigger: "admin", fetch: b.fetch, maxProcess: b.maxProcess, userId: u.id });
  return ok(r);
});
