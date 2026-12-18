"use client";
import { useState } from "react";
import { api } from "@/lib/client";

interface Step { id: number; stage: string; title: string; description: string; skills: string[] }
type Status = "in_progress" | "done" | null;

export default function RoadmapChecklist({ steps, initial, loggedIn }: { steps: Step[]; initial: Record<number, Status>; loggedIn: boolean }) {
  const [status, setStatus] = useState<Record<number, Status>>(initial);
  const [err, setErr] = useState("");
  async function set(id: number, s: Status) {
    const prev = status[id] ?? null;
    setStatus((x) => ({ ...x, [id]: s }));
    try { await api("/api/progress", { method: "PUT", body: { stepId: id, status: s } }); }
    catch (e: any) { setErr(e.message); setStatus((x) => ({ ...x, [id]: prev })); }
  }
  const stages = [...new Set(steps.map((s) => s.stage))];
  const done = steps.filter((s) => status[s.id] === "done").length;
  return (
    <div className="space-y-5">
      {loggedIn && (
        <div>
          <div className="mb-1 flex justify-between text-sm"><span className="font-medium">Your progress</span><span>{done}/{steps.length} done</span></div>
          <div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-emerald-950/500 transition-all" style={{ width: `${(done / Math.max(1, steps.length)) * 100}%` }} /></div>
        </div>
      )}
      {err && <p className="text-sm text-red-300">{err}</p>}
      {stages.map((stage, si) => (
        <div key={stage}>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-brand-700">Stage {si + 1}: {stage}</h3>
          <ol className="space-y-2">
            {steps.filter((s) => s.stage === stage).map((s) => {
              const st = status[s.id] ?? null;
              return (
                <li key={s.id} className={`rounded-xl border p-3 ${st === "done" ? "border-emerald-800/60 bg-emerald-950/50" : st === "in_progress" ? "border-amber-800/60 bg-amber-950/50" : "border-slate-200 bg-surface"}`}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="font-medium">{s.title}</div>
                      <p className="mt-0.5 text-sm text-slate-600">{s.description}</p>
                      <div className="mt-2 flex flex-wrap gap-1">{s.skills.map((k) => <span key={k} className="chip">{k}</span>)}</div>
                    </div>
                    {loggedIn && (
                      <select aria-label={`Status of ${s.title}`} className="input w-auto" value={st ?? ""} onChange={(e) => set(s.id, (e.target.value || null) as Status)}>
                        <option value="">Not started</option><option value="in_progress">In progress</option><option value="done">Done ✓</option>
                      </select>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      ))}
    </div>
  );
}
