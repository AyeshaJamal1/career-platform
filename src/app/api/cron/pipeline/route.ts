import { config } from "@/lib/config";
import { fail, handler, ok } from "@/lib/api";
import { runPipeline } from "@/lib/pipeline/run";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

/** Called weekly by Vercel Cron (see vercel.json). Vercel sends "Authorization: Bearer $CRON_SECRET". */
export const GET = handler(async (req) => {
  if (!config.cronSecret || req.headers.get("authorization") !== `Bearer ${config.cronSecret}`) return fail(401, "Unauthorized");
  return ok(await runPipeline({ trigger: "cron", maxProcess: 60 }));
});
