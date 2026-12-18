import { config } from "../config";
import { query } from "../db";

export interface TraceStep {
  type: string;
  name: string;
  input?: unknown;
  output?: unknown;
  ms?: number;
}

export class Trace {
  steps: TraceStep[] = [];
  model = "";
  private t0 = Date.now();
  constructor(public kind: string, public name: string, public userId: number | null, public input: unknown) {}

  async step<T>(type: string, name: string, input: unknown, fn: () => Promise<T>, summarize?: (r: T) => unknown): Promise<T> {
    const t = Date.now();
    try {
      const r = await fn();
      this.steps.push({ type, name, input, output: summarize ? summarize(r) : r, ms: Date.now() - t });
      return r;
    } catch (e) {
      this.steps.push({ type, name, input, output: { error: String(e) }, ms: Date.now() - t });
      throw e;
    }
  }

  async end(output: unknown, error?: unknown) {
    const latency = Date.now() - this.t0;
    const status = error ? "error" : "ok";
    try {
      await query(
        `INSERT INTO ai_traces (user_id, kind, name, model, input, output, steps, latency_ms, status, error)
         VALUES ($1,$2,$3,$4,$5::jsonb,$6::jsonb,$7::jsonb,$8,$9,$10)`,
        [this.userId, this.kind, this.name, this.model, JSON.stringify(this.input ?? null), JSON.stringify(output ?? null),
          JSON.stringify(this.steps), latency, status, error ? String(error).slice(0, 1000) : null],
      );
    } catch (e) {
      console.error("trace insert failed", e);
    }
    await sendToLangfuse(this, output, latency, status).catch(() => {});
  }
}

/** Optional: mirror traces to Langfuse using its public ingestion API. */
async function sendToLangfuse(t: Trace, output: unknown, latency: number, status: string) {
  if (!config.langfusePublic || !config.langfuseSecret) return;
  const id = crypto.randomUUID();
  const now = new Date();
  const start = new Date(now.getTime() - latency).toISOString();
  const batch: any[] = [
    {
      id: crypto.randomUUID(), type: "trace-create", timestamp: now.toISOString(),
      body: { id, name: `${t.kind}:${t.name}`, userId: t.userId ? String(t.userId) : undefined, input: t.input, output,
        metadata: { status, latency_ms: latency, model: t.model }, tags: [t.kind] },
    },
    ...t.steps.map((s) => ({
      id: crypto.randomUUID(), type: s.type === "llm" ? "generation-create" : "span-create", timestamp: now.toISOString(),
      body: { id: crypto.randomUUID(), traceId: id, name: s.name, input: s.input, output: s.output, startTime: start,
        ...(s.type === "llm" ? { model: t.model } : {}), metadata: { ms: s.ms } },
    })),
  ];
  await fetch(`${config.langfuseHost}/api/public/ingestion`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Basic " + Buffer.from(`${config.langfusePublic}:${config.langfuseSecret}`).toString("base64"),
    },
    body: JSON.stringify({ batch }),
  });
}
