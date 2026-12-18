import { config } from "../config";

export interface RawJob {
  source: string;
  externalId: string;
  title: string;
  company: string;
  location: string;
  url: string;
  description: string;
  tags: string[];
  postedAt: string | null;
  hint?: string; // career slug suggested by the search that found it
}

export function stripHtml(html: string) {
  return (html || "")
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<br\s*\/?>|<\/(p|li|h\d|div)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"')
    .replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim();
}

async function getJson(url: string): Promise<any> {
  const res = await fetch(url, { headers: { Accept: "application/json", "User-Agent": "career-platform-student-project/1.0" } });
  if (!res.ok) throw new Error(`${new URL(url).host} returned ${res.status}`);
  return res.json();
}

/** Arbeitnow: free public job board API, no key. Europe + remote. */
export async function fetchArbeitnow(pages = 3): Promise<RawJob[]> {
  const out: RawJob[] = [];
  for (let p = 1; p <= pages; p++) {
    const data = await getJson(`https://www.arbeitnow.com/api/job-board-api?page=${p}`);
    for (const j of data?.data ?? []) {
      out.push({
        source: "arbeitnow",
        externalId: String(j.slug),
        title: String(j.title ?? ""),
        company: String(j.company_name ?? ""),
        location: j.remote ? `${j.location ?? ""} (remote)`.trim() : String(j.location ?? ""),
        url: String(j.url ?? ""),
        description: stripHtml(String(j.description ?? "")),
        tags: Array.isArray(j.tags) ? j.tags.map(String) : [],
        postedAt: j.created_at ? new Date(Number(j.created_at) * 1000).toISOString() : null,
      });
    }
    if (!data?.links?.next) break;
  }
  return out;
}

/** Remotive: free public remote-jobs API, no key. Asks for few calls per day and attribution; we only analyse, never repost. */
export async function fetchRemotive(): Promise<RawJob[]> {
  const data = await getJson(`https://remotive.com/api/remote-jobs?limit=150`);
  return (data?.jobs ?? []).map((j: any) => ({
    source: "remotive",
    externalId: String(j.id),
    title: String(j.title ?? ""),
    company: String(j.company_name ?? ""),
    location: String(j.candidate_required_location ?? "Remote"),
    url: String(j.url ?? ""),
    description: stripHtml(String(j.description ?? "")),
    tags: [...(Array.isArray(j.tags) ? j.tags.map(String) : []), String(j.category ?? "")].filter(Boolean),
    postedAt: j.publication_date ? new Date(j.publication_date).toISOString() : null,
  }));
}

/** Adzuna: free developer key, keyword search across many countries. Optional. */
export async function fetchAdzuna(term: string, careerSlug: string): Promise<RawJob[]> {
  if (!config.adzunaId || !config.adzunaKey) return [];
  const u = new URL(`https://api.adzuna.com/v1/api/jobs/${config.adzunaCountry}/search/1`);
  u.searchParams.set("app_id", config.adzunaId);
  u.searchParams.set("app_key", config.adzunaKey);
  u.searchParams.set("results_per_page", "25");
  u.searchParams.set("what", term);
  u.searchParams.set("content-type", "application/json");
  const data = await getJson(u.toString());
  return (data?.results ?? []).map((j: any) => ({
    source: "adzuna",
    externalId: String(j.id),
    title: stripHtml(String(j.title ?? "")),
    company: String(j.company?.display_name ?? ""),
    location: String(j.location?.display_name ?? ""),
    url: String(j.redirect_url ?? ""),
    description: stripHtml(String(j.description ?? "")),
    tags: [String(j.category?.label ?? "")].filter(Boolean),
    postedAt: j.created ? new Date(j.created).toISOString() : null,
    hint: careerSlug,
  }));
}
