// Runs before `next build` on every deploy: creates tables, seeds content, builds the RAG index.
import { rawDriver } from "../src/lib/db";
import { migrate } from "../src/lib/migrate";

async function main() {
  if (!process.env.DATABASE_URL) {
    console.log("[migrate] DATABASE_URL not set — skipping (local mode uses PGlite and migrates on first request).");
    return;
  }
  const db = await rawDriver();
  await migrate(db, (m) => console.log(`[migrate] ${m}`));
  try {
    const { syncKnowledge } = await import("../src/lib/indexer");
    const r = await syncKnowledge();
    console.log(`[migrate] knowledge base indexed: ${JSON.stringify(r)}`);
  } catch (e) {
    console.warn(`[migrate] indexing skipped (${String(e).slice(0, 200)}). Use Admin → Rebuild RAG index after deploy.`);
  }
  process.exit(0);
}
main().catch((e) => {
  console.error("[migrate] failed:", e);
  process.exit(1);
});
