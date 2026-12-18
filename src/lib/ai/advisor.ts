import { aiEnabled } from "../config";
import { retrieve, type Retrieved } from "../indexer";
import { embedQuery } from "./embeddings";
import { generate, type GeminiContent } from "./gemini";
import { Trace } from "./trace";

export const ADVISOR_SYSTEM = `You are "Compass", a friendly, honest career advisor for students and young people aged 15-23.
Answer using ONLY the numbered context passages from the platform's curated library and job-market data.
- Cite sources inline like [1] or [2] right after the sentence they support.
- If the context doesn't cover the question, say so plainly, then give brief general guidance labelled "General advice:".
- Be practical: concrete next steps, free resources first, realistic timelines. Mention when something costs money.
- Write simply (the reader may be 15). Under 220 words. Use short paragraphs or a short list.
- Never ask for or store personal sensitive details. For mental health or safety concerns, encourage talking to a trusted adult or professional.`;

export interface AdvisorAnswer {
  answer: string;
  sources: { n: number; title: string; url: string | null; type: string; score: number }[];
  mode: "gemini" | "offline";
  traceId?: number;
}

function contextBlock(chunks: Retrieved[]) {
  return chunks.map((c, i) => `[${i + 1}] ${c.title} (${c.source_type}${c.url ? `, ${c.url}` : ""})\n${c.content}`).join("\n\n");
}

export async function askAdvisor(params: { userId: number; message: string; history?: { role: "user" | "assistant"; text: string }[]; careerName?: string | null }): Promise<AdvisorAnswer> {
  const trace = new Trace("chat", "career-advisor-rag", params.userId, { message: params.message, career: params.careerName });
  try {
    const searchText = params.message;
    const { vector, model } = await trace.step("embed", "embed-query", { text: searchText }, () => embedQuery(searchText), (r) => ({ model: r.model, dims: r.vector.length }));
    const chunks = await trace.step("retrieve", "vector-search", { k: 6 }, () => retrieve(vector, model, 6),
      (r) => r.map((c) => ({ id: c.id, title: c.title, score: Number(c.score.toFixed(3)) })));
    const sources = chunks.map((c, i) => ({ n: i + 1, title: c.title, url: c.url, type: c.source_type, score: Number(c.score.toFixed(3)) }));

    let answer: string;
    if (aiEnabled()) {
      const history: GeminiContent[] = (params.history ?? []).slice(-6).map((h) => ({ role: h.role === "user" ? "user" : "model", parts: [{ text: h.text.slice(0, 1500) }] }));
      const prompt = `Context passages:\n${contextBlock(chunks)}\n\n${params.careerName ? `The student's chosen career path: ${params.careerName}.\n` : ""}Question: ${params.message}`;
      const r = await trace.step("llm", "generate-answer", { prompt: prompt.slice(0, 4000) },
        () => generate({ system: ADVISOR_SYSTEM, contents: [...history, { role: "user", parts: [{ text: prompt }] }], temperature: 0.4 }),
        (r) => ({ text: r.text, usage: r.usage }));
      trace.model = r.model;
      answer = r.text.trim() || "Sorry, I couldn't generate an answer. Please try rephrasing.";
    } else {
      trace.model = "offline-retrieval";
      answer = chunks.length
        ? `AI generation is in offline mode, so here are the most relevant items from the library for your question:\n\n` +
          chunks.slice(0, 4).map((c, i) => `• **${c.title}** [${i + 1}] — ${c.content.slice(0, 180)}…`).join("\n")
        : "I couldn't find anything in the library for that yet.";
    }
    const out: AdvisorAnswer = { answer, sources, mode: aiEnabled() ? "gemini" : "offline" };
    await trace.end({ answer, sources: sources.map((s) => s.title) });
    return out;
  } catch (e) {
    await trace.end(null, e);
    throw e;
  }
}
