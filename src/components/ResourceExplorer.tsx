"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import ResourceCard, { type Res } from "./ResourceCard";

const TYPES = ["course", "certification", "tutorial", "roadmap", "article", "video", "tool", "community", "book"];

export default function ResourceExplorer({ careers, loggedIn, saved }: { careers: { slug: string; name: string }[]; loggedIn: boolean; saved: Record<number, "saved" | "completed"> }) {
  const [f, setF] = useState({ q: "", career: "", type: "", level: "", free: false });
  const [data, setData] = useState<{ results: Res[]; semantic: boolean } | null>(null);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [msg, setMsg] = useState("");

  async function load(q = f) {
    setLoading(true);
    const p = new URLSearchParams();
    if (q.q) p.set("q", q.q);
    if (q.career) p.set("career", q.career);
    if (q.type) p.set("type", q.type);
    if (q.level) p.set("level", q.level);
    if (q.free) p.set("free", "1");
    try { setData(await api(`/api/resources?${p}`)); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function update(patch: Partial<typeof f>) {
    const n = { ...f, ...patch };
    setF(n);
    if (!("q" in patch)) load(n);
  }

  async function suggest(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    try {
      const r = await api("/api/resources", { body: { title: d.get("title"), url: d.get("url"), type: d.get("type"), provider: d.get("provider"), level: d.get("level"), isFree: d.get("isFree") === "on", description: d.get("description"), careerSlug: d.get("career") || null } });
      setMsg(r.resource.status === "approved" ? "Added to the library." : "Thanks! An admin will review your suggestion.");
      (e.target as HTMLFormElement).reset();
      setShowForm(false);
    } catch (err: any) { setMsg(err.message); }
  }

  return (
    <div className="space-y-5">
      <form className="card grid gap-3 md:grid-cols-6" onSubmit={(e) => { e.preventDefault(); load(); }}>
        <div className="md:col-span-2">
          <label className="label">Search by meaning</label>
          <input className="input" placeholder='e.g. "free python course for beginners"' value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} />
        </div>
        <div><label className="label">Career</label><select className="input" value={f.career} onChange={(e) => update({ career: e.target.value })}><option value="">All</option>{careers.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></div>
        <div><label className="label">Type</label><select className="input" value={f.type} onChange={(e) => update({ type: e.target.value })}><option value="">All</option>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></div>
        <div><label className="label">Level</label><select className="input" value={f.level} onChange={(e) => update({ level: e.target.value })}><option value="">All</option><option>beginner</option><option>intermediate</option><option>advanced</option></select></div>
        <div className="flex items-end gap-2">
          <label className="flex items-center gap-2 pb-2 text-sm"><input type="checkbox" checked={f.free} onChange={(e) => update({ free: e.target.checked })} /> Free only</label>
          <button className="btn ml-auto">Search</button>
        </div>
      </form>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="muted">{loading ? "Loading…" : data ? `${data.results.length} resources${data.semantic ? " ranked by semantic similarity (vector search)" : ""}` : ""}</p>
        {loggedIn && <button className="btn-ghost" onClick={() => setShowForm((x) => !x)}>{showForm ? "Cancel" : "＋ Suggest a resource"}</button>}
      </div>
      {msg && <p className="rounded-lg bg-brand-50 p-2 text-sm text-brand-700">{msg}</p>}
      {showForm && (
        <form onSubmit={suggest} className="card grid gap-3 md:grid-cols-2">
          <div><label className="label">Title</label><input name="title" required minLength={3} className="input" /></div>
          <div><label className="label">Link (https://…)</label><input name="url" type="url" required className="input" /></div>
          <div><label className="label">Type</label><select name="type" className="input">{TYPES.map((t) => <option key={t}>{t}</option>)}</select></div>
          <div><label className="label">Career</label><select name="career" className="input"><option value="">General</option>{careers.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></div>
          <div><label className="label">Provider</label><input name="provider" className="input" /></div>
          <div><label className="label">Level</label><select name="level" className="input"><option>beginner</option><option>intermediate</option><option>advanced</option></select></div>
          <div className="md:col-span-2"><label className="label">Why is it useful?</label><textarea name="description" maxLength={600} className="input" rows={2} /></div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isFree" defaultChecked /> It's free</label>
          <div className="text-right"><button className="btn">Submit</button></div>
        </form>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data?.results.map((r) => <ResourceCard key={r.id} r={r} saved={saved[r.id]} loggedIn={loggedIn} />)}
      </div>
    </div>
  );
}
