import { config, EMBED_DIM } from "../config";

const BASE = "https://generativelanguage.googleapis.com/v1beta";

export interface GeminiPart {
  text?: string;
  functionCall?: { name: string; args?: Record<string, unknown> };
  functionResponse?: { name: string; response: Record<string, unknown> };
  [k: string]: unknown;
}
export interface GeminiContent {
  role: "user" | "model";
  parts: GeminiPart[];
}
export interface FunctionDeclaration {
  name: string;
  description: string;
  parameters?: Record<string, unknown>;
}
export interface GenerateResult {
  text: string;
  parts: GeminiPart[];
  content: GeminiContent;
  usage: { input: number; output: number };
  model: string;
}

async function post(path: string, body: unknown, attempt = 0): Promise<any> {
  const res = await fetch(`${BASE}/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": config.geminiKey },
    body: JSON.stringify(body),
  });
  if ((res.status === 429 || res.status === 503) && attempt < 2) {
    await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
    return post(path, body, attempt + 1);
  }
  if (!res.ok) {
    const t = await res.text();
    throw new Error(`Gemini ${res.status}: ${t.slice(0, 300)}`);
  }
  return res.json();
}

export async function generate(opts: {
  system?: string;
  contents: GeminiContent[];
  tools?: FunctionDeclaration[];
  json?: boolean;
  temperature?: number;
}): Promise<GenerateResult> {
  const body: Record<string, unknown> = {
    contents: opts.contents,
    generationConfig: {
      temperature: opts.temperature ?? 0.3,
      ...(opts.json ? { responseMimeType: "application/json" } : {}),
    },
  };
  if (opts.system) body.systemInstruction = { parts: [{ text: opts.system }] };
  if (opts.tools?.length) body.tools = [{ functionDeclarations: opts.tools }];
  const data = await post(`models/${config.geminiModel}:generateContent`, body);
  const content: GeminiContent = data?.candidates?.[0]?.content ?? { role: "model", parts: [] };
  if (!content.role) content.role = "model";
  const parts: GeminiPart[] = content.parts ?? [];
  return {
    text: parts.filter((p) => typeof p.text === "string" && !p.thought).map((p) => p.text).join(""),
    parts,
    content: { role: "model", parts },
    usage: {
      input: data?.usageMetadata?.promptTokenCount ?? 0,
      output: data?.usageMetadata?.candidatesTokenCount ?? 0,
    },
    model: data?.modelVersion ?? config.geminiModel,
  };
}

function normalize(v: number[]) {
  const n = Math.sqrt(v.reduce((s, x) => s + x * x, 0)) || 1;
  return v.map((x) => x / n);
}

export async function embedBatch(texts: string[], taskType: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY"): Promise<number[][]> {
  const out: number[][] = [];
  for (let i = 0; i < texts.length; i += 90) {
    const chunk = texts.slice(i, i + 90);
    const data = await post(`models/${config.embedModel}:batchEmbedContents`, {
      requests: chunk.map((t) => ({
        model: `models/${config.embedModel}`,
        content: { parts: [{ text: t.slice(0, 6000) }] },
        taskType,
        outputDimensionality: EMBED_DIM,
      })),
    });
    for (const e of data.embeddings ?? []) out.push(normalize(e.values));
  }
  return out;
}

/** Pulls the first JSON object/array out of model text (models sometimes wrap JSON in prose or fences). */
export function parseJsonLoose<T = any>(text: string): T | null {
  const t = text.replace(/```json|```/g, "").trim();
  try {
    return JSON.parse(t);
  } catch {
    const start = t.search(/[\[{]/);
    const end = Math.max(t.lastIndexOf("}"), t.lastIndexOf("]"));
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(t.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}
