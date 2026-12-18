"use client";
import { useState } from "react";
import Link from "next/link";
import { api } from "@/lib/client";

export default function AuthForm({ mode, next }: { mode: "login" | "signup"; next?: string }) {
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    const f = new FormData(e.currentTarget);
    try {
      if (mode === "signup") {
        await api("/api/auth/signup", { body: { name: f.get("name"), email: f.get("email"), password: f.get("password"), ageGroup: f.get("ageGroup"), agree: f.get("agree") === "on" } });
      } else {
        await api("/api/auth/login", { body: { email: f.get("email"), password: f.get("password") } });
      }
      window.location.href = next && next.startsWith("/") ? next : "/dashboard";
    } catch (e: any) {
      setErr(e.message);
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className="card mx-auto max-w-md space-y-4">
      <h1 className="h2">{mode === "login" ? "Welcome back" : "Create your free account"}</h1>
      {mode === "signup" && (
        <div><label className="label">Name</label><input name="name" required minLength={2} className="input" placeholder="Your first name is enough" /></div>
      )}
      <div><label className="label">Email</label><input name="email" type="email" required className="input" /></div>
      <div><label className="label">Password</label><input name="password" type="password" required minLength={mode === "signup" ? 8 : 1} className="input" /></div>
      {mode === "signup" && (
        <>
          <div>
            <label className="label">Age group</label>
            <select name="ageGroup" className="input" defaultValue="15-17">
              <option value="15-17">15–17</option><option value="18-20">18–20</option><option value="21-23">21–23</option><option value="other">Other</option>
            </select>
            <p className="mt-1 text-xs text-slate-500">We only store an age group, never your date of birth.</p>
          </div>
          <label className="flex items-start gap-2 text-sm text-slate-600">
            <input type="checkbox" name="agree" className="mt-1" required />
            <span>I agree to the <Link href="/privacy" className="text-brand-300 underline" target="_blank">privacy policy & terms</Link>. If I'm under 18, a parent or guardian knows I'm using this site.</span>
          </label>
        </>
      )}
      {err && <p className="rounded-lg bg-red-950/50 p-2 text-sm text-red-300">{err}</p>}
      <button className="btn w-full" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}</button>
      <p className="text-center text-sm text-slate-500">
        {mode === "login" ? <>New here? <Link href="/signup" className="text-brand-300">Create an account</Link></> : <>Already have an account? <Link href="/login" className="text-brand-300">Log in</Link></>}
      </p>
    </form>
  );
}
