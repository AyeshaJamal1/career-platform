import { aiEnabled, currentEmbedModel, EMBED_DIM } from "../config";
import { embedBatch } from "./gemini";

// Offline fallback embedding: feature hashing of words and word pairs into EMBED_DIM dimensions.
// Not as good as a neural model, but deterministic, free, and lets the whole RAG flow run without a key.
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const STOP = new Set("a an the and or of to in for on with is are be as at by from it this that your you i my how what which do can will into about".split(" "));

export function localEmbed(text: string): number[] {
  const v = new Array(EMBED_DIM).fill(0);
  const words = text.toLowerCase().normalize("NFKD").replace(/[^a-z0-9+#.\s]/g, " ").split(/\s+/).filter((w) => w && !STOP.has(w));
  const feats = [...words, ...words.slice(1).map((w, i) => words[i] + "_" + w)];
  for (const f of feats) {
    const h = hash(f);
    v[h % EMBED_DIM] += (h & 1 ? 1 : -1) * (f.includes("_") ? 0.5 : 1);
  }
  const n = Math.sqrt(v.reduce((s, x) => s + x * x, 0)) || 1;
  return v.map((x) => x / n);
}

export async function embedDocuments(texts: string[]): Promise<{ vectors: number[][]; model: string }> {
  if (!texts.length) return { vectors: [], model: currentEmbedModel() };
  if (aiEnabled()) return { vectors: await embedBatch(texts, "RETRIEVAL_DOCUMENT"), model: currentEmbedModel() };
  return { vectors: texts.map(localEmbed), model: currentEmbedModel() };
}

export async function embedQuery(text: string): Promise<{ vector: number[]; model: string }> {
  if (aiEnabled()) return { vector: (await embedBatch([text], "RETRIEVAL_QUERY"))[0], model: currentEmbedModel() };
  return { vector: localEmbed(text), model: currentEmbedModel() };
}

export function cosine(a: number[], b: number[]) {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}
