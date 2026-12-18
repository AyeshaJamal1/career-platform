export default function BarList({ items, max }: { items: { label: string; value: number; hint?: string }[]; max?: number }) {
  const m = max ?? Math.max(1, ...items.map((i) => i.value));
  if (!items.length) return <p className="muted">No data yet.</p>;
  return (
    <ul className="space-y-2">
      {items.map((i) => (
        <li key={i.label} className="text-sm">
          <div className="mb-0.5 flex justify-between gap-2">
            <span className="font-medium">{i.label}</span>
            <span className="tabular-nums text-slate-500">{i.hint ?? i.value}</span>
          </div>
          <div className="h-2 rounded-full bg-slate-100">
            <div className="h-2 rounded-full bg-brand-500" style={{ width: `${Math.max(3, (i.value / m) * 100)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
