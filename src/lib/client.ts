"use client";
export async function api<T = any>(url: string, opts: { method?: string; body?: unknown } = {}): Promise<T> {
  const res = await fetch(url, {
    method: opts.method ?? (opts.body ? "POST" : "GET"),
    headers: opts.body ? { "Content-Type": "application/json" } : undefined,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const fieldErrors = data?.details?.fieldErrors ? Object.values(data.details.fieldErrors).flat().join(" ") : "";
    throw new Error(fieldErrors || data?.error || `Request failed (${res.status})`);
  }
  return data as T;
}
