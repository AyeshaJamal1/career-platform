import { handler, ok, requireAdmin } from "@/lib/api";
import { one, query } from "@/lib/db";
import { aiEnabled, config, currentEmbedModel } from "@/lib/config";

export const dynamic = "force-dynamic";

export const GET = handler(async () => {
  await requireAdmin();
  const counts = await one(`SELECT
    (SELECT count(*)::int FROM users) AS users,
    (SELECT count(*)::int FROM resources WHERE status='approved') AS resources,
    (SELECT count(*)::int FROM resources WHERE status='pending') AS pending_resources,
    (SELECT count(*)::int FROM job_postings) AS postings,
    (SELECT count(*)::int FROM job_postings WHERE processed_at IS NOT NULL) AS processed,
    (SELECT count(*)::int FROM job_skills) AS skill_mentions,
    (SELECT count(*)::int FROM knowledge_chunks WHERE embedding IS NOT NULL) AS embedded_chunks,
    (SELECT count(*)::int FROM ai_traces) AS traces,
    (SELECT count(*)::int FROM portfolio_items) AS portfolio_items`);
  const runs = await query(`SELECT id, trigger, started_at, finished_at, status, stats, error FROM pipeline_runs ORDER BY id DESC LIMIT 10`);
  return ok({ counts, runs, ai: { enabled: aiEnabled(), model: aiEnabled() ? config.geminiModel : "offline", embeddings: currentEmbedModel(), langfuse: Boolean(config.langfusePublic) } });
});
