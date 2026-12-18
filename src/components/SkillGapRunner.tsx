"use client";
import { useState } from "react";
import { api } from "@/lib/client";

export default function SkillGapRunner({ hasCareer }: { hasCareer: boolean }) {
  const [r, setR] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function run() {
    setBusy(true); setErr("");
    try { setR(await api("/api/agent/skill-gap", { method: "POST" })); } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  }
  if (!hasCareer) return <div className="card">Choose a career goal on your <a href="/dashboard" className="text-brand-300">dashboard</a> first.</div>;
  return (
    <div className="space-y-4">
      <button className="btn px-6 py-3" onClick={run} disabled={busy}>{busy ? "The agent is working…" : r ? "Run again" : "Run my skill-gap analysis"}</button>
      {err && <p className="text-sm text-red-300">{err}</p>}
      {r && (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="card lg:col-span-2 space-y-4">
            <div className="flex items-center gap-4">
              <div className="grid h-20 w-20 shrink-0 place-items-center rounded-full border-8 border-brand-100 text-2xl font-bold text-brand-700">{r.readiness_score}</div>
              <div><div className="font-semibold">Readiness score</div><p className="text-sm text-slate-600">{r.summary}</p>
                <p className="mt-1 text-xs text-slate-400">Skill coverage {r.coverage}% · based on {r.basis === "job-postings" ? `${r.postings_analysed} job postings` : "roadmap skills"}</p></div>
            </div>
            {r.strengths?.length > 0 && <div><h3 className="font-semibold">Strengths</h3><div className="mt-1 flex flex-wrap gap-1.5">{r.strengths.map((s: string) => <span key={s} className="chip bg-emerald-950/50 text-emerald-300">✓ {s}</span>)}</div></div>}
            <div>
              <h3 className="font-semibold">Biggest gaps</h3>
              <ul className="mt-2 space-y-2">{r.gaps.map((g: any) => (
                <li key={g.skill} className="rounded-xl bg-amber-950/50 p-3 text-sm">
                  <div className="font-medium">{g.skill}{g.demand_pct != null && r.basis === "job-postings" ? <span className="ml-2 chip">{g.demand_pct}% of postings</span> : null}</div>
                  <div className="text-slate-600">{g.why}</div>
                  {g.resource && <a href={g.resource.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-brand-700 underline">📚 {g.resource.title}</a>}
                </li>))}
              </ul>
            </div>
            <div><h3 className="font-semibold">Your action plan</h3><ol className="mt-1 list-decimal space-y-1 pl-5 text-sm">{r.next_steps.map((s: string) => <li key={s}>{s}</li>)}</ol></div>
          </div>
          <div className="card h-fit">
            <h3 className="font-semibold">How the agent worked</h3>
            <p className="muted mb-2">{r.mode === "gemini-agent" ? "Gemini chose these tool calls itself:" : "Offline workflow (no AI key) ran these tools:"}</p>
            <ol className="space-y-1 text-xs">{r.tool_calls.map((c: any, i: number) => <li key={i} className="rounded bg-slate-100 px-2 py-1 font-mono">{i + 1}. {c.name}({c.args && Object.keys(c.args).length ? JSON.stringify(c.args) : ""})</li>)}</ol>
          </div>
        </div>
      )}
    </div>
  );
}
