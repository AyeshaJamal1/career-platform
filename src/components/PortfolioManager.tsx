"use client";
import { useState } from "react";
import { api } from "@/lib/client";

export interface Item { id: number; kind: string; title: string; description: string; url: string | null; skills: string[]; achieved_on: string | null }
const KINDS = { project: "🛠️ Project", certificate: "📜 Certificate", achievement: "🏆 Achievement", experience: "💼 Experience" } as Record<string, string>;
const empty = { kind: "project", title: "", description: "", url: "", skills: "", achievedOn: "" };

export default function PortfolioManager({ initial }: { initial: Item[] }) {
  const [items, setItems] = useState(initial);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState<number | null>(null);
  const [err, setErr] = useState("");

  async function reload() { setItems((await api("/api/portfolio")).items); }
  async function save(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    const body = { kind: form.kind, title: form.title, description: form.description, url: form.url || null,
      skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean), achievedOn: form.achievedOn || null };
    try {
      if (editing) await api(`/api/portfolio/${editing}`, { method: "PATCH", body });
      else await api("/api/portfolio", { body });
      setForm(empty); setEditing(null); await reload();
    } catch (e: any) { setErr(e.message); }
  }
  async function del(id: number) {
    if (!confirm("Delete this item?")) return;
    await api(`/api/portfolio/${id}`, { method: "DELETE" }); await reload();
  }
  function edit(i: Item) {
    setEditing(i.id);
    setForm({ kind: i.kind, title: i.title, description: i.description, url: i.url ?? "", skills: i.skills.join(", "), achievedOn: i.achieved_on ?? "" });
  }
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <form onSubmit={save} className="card h-fit space-y-3">
        <h2 className="h2">{editing ? "Edit item" : "Add to portfolio"}</h2>
        <div><label className="label">Type</label><select className="input" value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}>{Object.entries(KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
        <div><label className="label">Title</label><input className="input" required minLength={2} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
        <div><label className="label">What did you do / learn?</label><textarea className="input" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
        <div><label className="label">Link (GitHub, certificate, demo)</label><input className="input" type="url" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} /></div>
        <div><label className="label">Skills used (comma-separated)</label><input className="input" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} placeholder="Python, SQL" /></div>
        <div><label className="label">Date</label><input className="input" type="date" value={form.achievedOn} onChange={(e) => setForm({ ...form, achievedOn: e.target.value })} /></div>
        {err && <p className="text-sm text-red-600">{err}</p>}
        <div className="flex gap-2"><button className="btn">{editing ? "Save changes" : "Add"}</button>{editing && <button type="button" className="btn-ghost" onClick={() => { setEditing(null); setForm(empty); }}>Cancel</button>}</div>
      </form>
      <div className="space-y-3 lg:col-span-2">
        {!items.length && <div className="card text-slate-500">Nothing here yet. Add your first project, certificate or achievement — even small ones count!</div>}
        {items.map((i) => (
          <div key={i.id} className="card">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div><span className="chip">{KINDS[i.kind]}</span>{i.achieved_on && <span className="ml-2 text-xs text-slate-500">{i.achieved_on}</span>}
                <h3 className="mt-1 font-semibold">{i.url ? <a href={i.url} target="_blank" rel="noopener noreferrer" className="hover:text-brand-600">{i.title} ↗</a> : i.title}</h3></div>
              <div className="flex gap-2"><button className="btn-ghost px-3 py-1 text-xs" onClick={() => edit(i)}>Edit</button><button className="btn-ghost px-3 py-1 text-xs text-red-600" onClick={() => del(i.id)}>Delete</button></div>
            </div>
            {i.description && <p className="mt-2 text-sm text-slate-600">{i.description}</p>}
            <div className="mt-2 flex flex-wrap gap-1">{i.skills.map((s) => <span key={s} className="chip bg-brand-50 text-brand-700">{s}</span>)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
