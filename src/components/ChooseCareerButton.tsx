"use client";
import { useState } from "react";
import { api } from "@/lib/client";

export default function ChooseCareerButton({ slug, current }: { slug: string; current: boolean }) {
  const [isCurrent, setIsCurrent] = useState(current);
  if (isCurrent) return <span className="chip bg-emerald-50 text-emerald-700">✓ Your chosen career</span>;
  return (
    <button className="btn" onClick={async () => { await api("/api/profile", { method: "PATCH", body: { careerSlug: slug } }); setIsCurrent(true); }}>
      Make this my career goal
    </button>
  );
}
