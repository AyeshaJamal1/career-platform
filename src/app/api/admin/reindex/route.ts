import { handler, ok, requireAdmin } from "@/lib/api";
import { syncKnowledge } from "@/lib/indexer";

export const maxDuration = 60;

export const POST = handler(async () => {
  await requireAdmin();
  return ok(await syncKnowledge());
});
