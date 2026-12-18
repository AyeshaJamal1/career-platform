"use client";
import { useState } from "react";
import { api } from "@/lib/client";

export interface Res { id: number; title: string; url: string; type: string; provider: string; level: string; is_free: boolean; description: string; career?: string | null; score?: number | null }

export default function ResourceCard({ r, saved, loggedIn }: { r: Res; saved?: "saved" | "completed" | null; loggedIn: boolean }) {
  const [s, setS] = useState(saved ?? null);
  async function set(v: "saved" | "completed" | null) {
    setS(v);
    await api(`/api/resources/${r.id}/save`, { method: "PUT", body: { status: v } }).catch(() => setS(saved ?? null));
  }
  return (
    <div className="card flex flex-col">
      <div className="flex flex-wrap gap-1.5">
        <span className="chip bg-brand-50 text-brand-700">{r.type}</span>
        <span className="chip">{r.level}</span>
        <span className={`chip ${r.is_free ? "bg-emerald-950/50 text-emerald-300" : "bg-amber-950/50 text-amber-300"}`}>{r.is_free ? "Free" : "Paid / partly paid"}</span>
        {r.score != null && <span className="chip" title="Semantic similarity to your search">match {(r.score * 100).toFixed(0)}%</span>}
      </div>
      <a href={r.url} target="_blank" rel="noopener noreferrer" className="mt-2 font-semibold hover:text-brand-300">{r.title} ↗</a>
      <div className="text-xs text-slate-500">{r.provider}{r.career ? ` · ${r.career}` : ""}</div>
      <p className="mt-2 flex-1 text-sm text-slate-600">{r.description}</p>
      {loggedIn && (
        <div className="mt-3 flex gap-2">
          <button className="btn-ghost px-3 py-1 text-xs" onClick={() => set(s === "saved" ? null : "saved")}>{s === "saved" ? "★ Saved" : "☆ Save"}</button>
          <button className="btn-ghost px-3 py-1 text-xs" onClick={() => set(s === "completed" ? null : "completed")}>{s === "completed" ? "✓ Completed" : "Mark completed"}</button>
        </div>
      )}
    </div>
  );
}
