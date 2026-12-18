import { Fragment } from "react";

// Minimal, safe renderer for model output: **bold**, bullet lines and [n] citations. No raw HTML is ever injected.
export default function RichText({ text, sources }: { text: string; sources?: { n: number; url: string | null; title: string }[] }) {
  const lines = text.split(/\n+/).filter((l) => l.trim());
  const inline = (s: string, k: string) =>
    s.split(/(\*\*[^*]+\*\*|\[\d+\])/g).map((part, i) => {
      const key = `${k}-${i}`;
      if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={key}>{part.slice(2, -2)}</strong>;
      const m = part.match(/^\[(\d+)\]$/);
      if (m) {
        const src = sources?.find((x) => x.n === Number(m[1]));
        return src?.url ? <a key={key} href={src.url} target={src.url.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" title={src.title} className="mx-0.5 rounded bg-brand-50 px-1 text-xs font-semibold text-brand-700 no-underline">{m[1]}</a>
          : <sup key={key} className="text-xs text-brand-700">[{m[1]}]</sup>;
      }
      return <Fragment key={key}>{part}</Fragment>;
    });
  return (
    <div className="space-y-2">
      {lines.map((l, i) => {
        const b = l.match(/^\s*(?:[-*•]|\d+\.)\s+(.*)$/);
        return b ? <div key={i} className="flex gap-2"><span>•</span><span>{inline(b[1], String(i))}</span></div> : <p key={i}>{inline(l.replace(/^#+\s*/, ""), String(i))}</p>;
      })}
    </div>
  );
}
