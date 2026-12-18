"use client";
import { useRef, useState } from "react";
import { api } from "@/lib/client";
import RichText from "./RichText";

interface Msg { role: "user" | "assistant"; text: string; sources?: { n: number; title: string; url: string | null; type: string; score: number }[]; mode?: string }

const STARTERS = [
  "I'm 16 and like computers. Where should I start?",
  "Which free certifications are worth doing for digital marketing?",
  "What skills do employers want for data analyst jobs?",
  "How do I become an electrical engineer in Pakistan?",
];

export default function AdvisorChat({ career }: { career: string | null }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const end = useRef<HTMLDivElement>(null);

  async function send(text: string) {
    if (!text.trim() || busy) return;
    setErr("");
    const history = msgs.map((m) => ({ role: m.role, text: m.text }));
    setMsgs((m) => [...m, { role: "user", text }]);
    setInput("");
    setBusy(true);
    try {
      const r = await api("/api/advisor", { body: { message: text, history } });
      setMsgs((m) => [...m, { role: "assistant", text: r.answer, sources: r.sources, mode: r.mode }]);
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setBusy(false);
      setTimeout(() => end.current?.scrollIntoView({ behavior: "smooth" }), 50);
    }
  }

  return (
    <div className="card flex min-h-[60vh] flex-col">
      <div className="flex-1 space-y-4 overflow-y-auto">
        {!msgs.length && (
          <div className="py-6 text-center">
            <div className="text-4xl">🧭</div>
            <p className="mt-2 font-medium">Ask me anything about preparing for your career{career ? ` in ${career}` : ""}.</p>
            <p className="muted">Answers are grounded in the curated library and real job-market data, with numbered sources.</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">{STARTERS.map((s) => <button key={s} className="btn-ghost text-xs" onClick={() => send(s)}>{s}</button>)}</div>
          </div>
        )}
        {msgs.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : ""}>
            <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${m.role === "user" ? "bg-brand-600 text-white" : "bg-slate-100"}`}>
              {m.role === "user" ? m.text : <RichText text={m.text} sources={m.sources} />}
              {m.sources && m.sources.length > 0 && (
                <details className="mt-3 text-xs text-slate-600">
                  <summary className="cursor-pointer font-medium">Sources ({m.sources.length}) · {m.mode === "gemini" ? "Gemini + RAG" : "offline retrieval"}</summary>
                  <ol className="mt-1 space-y-0.5">{m.sources.map((s) => <li key={s.n}>[{s.n}] {s.url ? <a href={s.url} className="underline" target={s.url.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">{s.title}</a> : s.title} <span className="text-slate-400">· {s.type} · sim {s.score}</span></li>)}</ol>
                </details>
              )}
            </div>
          </div>
        ))}
        {busy && <div className="muted animate-pulse">Searching the library and thinking…</div>}
        <div ref={end} />
      </div>
      {err && <p className="mt-2 text-sm text-red-300">{err}</p>}
      <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); send(input); }}>
        <input className="input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type your question…" maxLength={1000} />
        <button className="btn" disabled={busy || !input.trim()}>Send</button>
      </form>
      <p className="mt-2 text-xs text-slate-400">AI can make mistakes — check important details with a teacher, counsellor or the official source.</p>
    </div>
  );
}
