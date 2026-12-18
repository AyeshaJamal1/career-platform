"use client";
import { useState } from "react";
import { api } from "@/lib/client";

export default function ProfileEditor({ careers, initial }: { careers: { slug: string; name: string }[]; initial: { careerSlug: string | null; skills: string[]; bio: string; ageGroup: string | null; portfolioPublic: boolean } }) {
  const [v, setV] = useState({ ...initial, skillsText: initial.skills.join(", ") });
  const [msg, setMsg] = useState("");
  async function save(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api("/api/profile", { method: "PATCH", body: {
        careerSlug: v.careerSlug || null, bio: v.bio, ageGroup: v.ageGroup ?? undefined, portfolioPublic: v.portfolioPublic,
        skills: v.skillsText.split(",").map((s) => s.trim()).filter(Boolean),
      } });
      setMsg("Saved ✓");
      setTimeout(() => window.location.reload(), 400);
    } catch (err: any) { setMsg(err.message); }
  }
  return (
    <form onSubmit={save} className="space-y-3">
      <div><label className="label">Career goal</label>
        <select className="input" value={v.careerSlug ?? ""} onChange={(e) => setV({ ...v, careerSlug: e.target.value || null })}>
          <option value="">Not decided yet</option>{careers.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select></div>
      <div><label className="label">Skills you already have (comma-separated)</label>
        <input className="input" value={v.skillsText} onChange={(e) => setV({ ...v, skillsText: e.target.value })} placeholder="Python, Canva, Communication" /></div>
      <div><label className="label">Short bio (shown on your public portfolio)</label>
        <textarea className="input" rows={2} maxLength={500} value={v.bio} onChange={(e) => setV({ ...v, bio: e.target.value })} /></div>
      <div className="flex flex-wrap items-center gap-4">
        <select className="input w-auto" value={v.ageGroup ?? "15-17"} onChange={(e) => setV({ ...v, ageGroup: e.target.value })}>
          <option value="15-17">15–17</option><option value="18-20">18–20</option><option value="21-23">21–23</option><option value="other">Other</option>
        </select>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={v.portfolioPublic} onChange={(e) => setV({ ...v, portfolioPublic: e.target.checked })} /> Make my portfolio public</label>
        <button className="btn ml-auto">Save profile</button>
      </div>
      {msg && <p className="text-sm text-brand-700">{msg}</p>}
    </form>
  );
}
