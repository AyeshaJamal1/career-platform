"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";

export default function AdminPanel({ pending: initialPending }: { pending: { id: number; title: string; url: string; type: string; career: string | null; submitter: string | null }[] }) {
  const [stats, setStats] = useState<any>(null);
  const [traces, setTraces] = useState<any[]>([]);
  const [kind, setKind] = useState("");
  const [busy, setBusy] = useState("");
  const [out, setOut] = useState<any>(null);
  const [pending, setPending] = useState(initialPending);

  async function refresh() {
    setStats(await api("/api/admin/stats"));
    setTraces((await api(`/api/admin/traces${kind ? `?kind=${kind}` : ""}`)).traces);
  }
  useEffect(() => { refresh(); }, [kind]); // eslint-disable-line react-hooks/exhaustive-deps

  async function action(name: string, url: string, body?: unknown) {
    setBusy(name); setOut(null);
    try { setOut(await api(url, { method: "POST", body: body ?? {} })); } catch (e: any) { setOut({ error: e.message }); }
    setBusy(""); refresh();
  }
  async function review(id: number, approve: boolean) {
    if (approve) await api(`/api/resources/${id}`, { method: "PATCH", body: { status: "approved" } });
    else await api(`/api/resources/${id}`, { method: "DELETE" });
    setPending((p) => p.filter((x) => x.id !== id)); refresh();
  }

  const c = stats?.counts ?? {};
  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {[["Users", c.users], ["Resources", c.resources], ["Job postings", c.postings], ["Postings analysed", c.processed], ["Skill mentions", c.skill_mentions], ["Embedded chunks", c.embedded_chunks], ["AI traces", c.traces], ["Portfolio items", c.portfolio_items], ["Pending resources", c.pending_resources]].map(([l, v]) => (
          <div key={l as string} className="card py-3"><div className="muted">{l}</div><div className="text-2xl font-bold">{v ?? "…"}</div></div>
        ))}
        <div className="card py-3"><div className="muted">AI mode</div><div className="text-sm font-semibold">{stats ? (stats.ai.enabled ? `Gemini (${stats.ai.model})` : "Offline fallback") : "…"}</div><div className="text-xs text-slate-500">{stats?.ai.embeddings}{stats?.ai.langfuse ? " · Langfuse on" : ""}</div></div>
      </div>

      <section className="card space-y-3">
        <h2 className="h2">Industry requirements tracker</h2>
        <p className="muted">Fetches new postings, classifies them, extracts requirements with the LLM in batches, then refreshes the RAG index. Free AI tiers are rate-limited, so each run processes up to 40 postings — run it again to process more.</p>
        <div className="flex flex-wrap gap-2">
          <button className="btn" disabled={!!busy} onClick={() => action("pipeline", "/api/admin/pipeline", { fetch: true, maxProcess: 40 })}>{busy === "pipeline" ? "Running… (can take a minute)" : "▶ Fetch & analyse jobs"}</button>
          <button className="btn-ghost" disabled={!!busy} onClick={() => action("process", "/api/admin/pipeline", { fetch: false, maxProcess: 40 })}>{busy === "process" ? "Processing…" : "Analyse 40 more (no fetch)"}</button>
          <button className="btn-ghost" disabled={!!busy} onClick={() => action("reindex", "/api/admin/reindex")}>{busy === "reindex" ? "Indexing…" : "↻ Rebuild RAG index"}</button>
        </div>
        {out && <pre className="max-h-64 overflow-auto rounded-xl bg-black p-3 text-xs text-brand-300 border border-slate-200">{JSON.stringify(out, null, 2)}</pre>}
        {stats?.runs?.length > 0 && (
          <table className="w-full text-left text-xs">
            <thead className="text-slate-500"><tr><th className="py-1">Run</th><th>Trigger</th><th>Started</th><th>Status</th><th>Inserted</th><th>Processed</th><th>Remaining</th><th>Errors</th></tr></thead>
            <tbody>{stats.runs.map((r: any) => (
              <tr key={r.id} className="border-t border-slate-100"><td className="py-1">#{r.id}</td><td>{r.trigger}</td><td>{String(r.started_at).slice(0, 19).replace("T", " ")}</td>
                <td><span className={`chip ${r.status === "ok" ? "bg-emerald-950/50 text-emerald-300" : r.status === "error" ? "bg-red-950/50 text-red-300" : ""}`}>{r.status}</span></td>
                <td>{r.stats?.inserted ?? "-"}</td><td>{r.stats?.processed ?? "-"}</td><td>{r.stats?.remaining ?? "-"}</td><td className="max-w-xs truncate" title={(r.stats?.errors ?? []).join("\n") || r.error}>{(r.stats?.errors ?? []).length || (r.error ? 1 : 0)}</td></tr>))}</tbody>
          </table>
        )}
      </section>

      <section className="card">
        <h2 className="h2 mb-3">Resources waiting for review</h2>
        {!pending.length ? <p className="muted">Nothing to review.</p> : (
          <ul className="divide-y divide-slate-100 text-sm">{pending.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <div><a href={p.url} target="_blank" rel="noopener noreferrer" className="font-medium hover:text-brand-300">{p.title} ↗</a><div className="text-xs text-slate-500">{p.type} · {p.career ?? "General"} · suggested by {p.submitter ?? "unknown"}</div></div>
              <div className="flex gap-2"><button className="btn px-3 py-1 text-xs" onClick={() => review(p.id, true)}>Approve</button><button className="btn-ghost px-3 py-1 text-xs text-red-300" onClick={() => review(p.id, false)}>Reject</button></div>
            </li>))}</ul>
        )}
      </section>

      <section className="card">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="h2">AI traces & logs</h2>
          <select className="input w-auto" value={kind} onChange={(e) => setKind(e.target.value)}><option value="">All kinds</option><option value="chat">chat (RAG)</option><option value="agent">agent</option><option value="pipeline">pipeline</option></select>
        </div>
        <ul className="space-y-2">{traces.map((t) => (
          <li key={t.id}>
            <details className="rounded-xl border border-slate-200 p-3 text-sm">
              <summary className="flex cursor-pointer flex-wrap items-center gap-2">
                <span className="font-mono text-xs text-slate-400">#{t.id}</span><span className="chip bg-brand-50 text-brand-700">{t.kind}</span><span className="font-medium">{t.name}</span>
                <span className={`chip ${t.status === "ok" ? "bg-emerald-950/50 text-emerald-300" : "bg-red-950/50 text-red-300"}`}>{t.status}</span>
                <span className="text-xs text-slate-500">{t.latency_ms} ms · {t.steps?.length ?? 0} steps · {t.model} · {t.user_email ?? "system"} · {String(t.created_at).slice(0, 19).replace("T", " ")}</span>
              </summary>
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                <div><div className="mb-1 text-xs font-semibold">Input</div><pre className="max-h-40 overflow-auto rounded bg-slate-50 p-2 text-xs">{JSON.stringify(t.input, null, 2)}</pre></div>
                <div><div className="mb-1 text-xs font-semibold">Output {t.error && <span className="text-red-300">· {t.error}</span>}</div><pre className="max-h-40 overflow-auto rounded bg-slate-50 p-2 text-xs">{JSON.stringify(t.output, null, 2)}</pre></div>
              </div>
              <div className="mt-3 text-xs font-semibold">Steps</div>
              <ol className="mt-1 space-y-1">{(t.steps ?? []).map((s: any, i: number) => (
                <li key={i}><details className="rounded bg-slate-50 p-2 text-xs"><summary className="cursor-pointer"><span className="font-mono">{i + 1}. [{s.type}] {s.name}</span> <span className="text-slate-500">{s.ms} ms</span></summary>
                  <pre className="mt-1 max-h-48 overflow-auto">{JSON.stringify({ input: s.input, output: s.output }, null, 2)}</pre></details></li>))}</ol>
            </details>
          </li>))}</ul>
      </section>
    </div>
  );
}
