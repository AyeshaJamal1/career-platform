import { aiEnabled, config, currentEmbedModel } from "@/lib/config";
import { one } from "@/lib/db";
import { handler, ok } from "@/lib/api";

export const dynamic = "force-dynamic";

export const GET = handler(async () => {
  const db = await one<{ now: string }>(`SELECT now()::text AS now`);
  return ok({ status: "ok", db: Boolean(db), ai: aiEnabled() ? { provider: "gemini", model: config.geminiModel } : { provider: "offline" }, embeddings: currentEmbedModel() });
});
