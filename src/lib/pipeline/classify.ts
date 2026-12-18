export interface CareerMatcher {
  id: number;
  slug: string;
  title_keywords: string[];
}

// Order matters: more specific careers first, so "Data Engineer" is Data, not Software.
const PRIORITY = ["data-science", "electrical-engineering", "ui-ux-design", "digital-marketing", "software-development"];

/** Assigns a job posting to a career using keywords in its title (and tags as a weaker signal). */
export function classifyJob(title: string, tags: string[], careers: CareerMatcher[], hint?: string): number | null {
  const t = ` ${title.toLowerCase()} `;
  const sorted = [...careers].sort((a, b) => {
    const ia = PRIORITY.indexOf(a.slug), ib = PRIORITY.indexOf(b.slug);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
  for (const c of sorted) if (c.title_keywords.some((k) => t.includes(k.toLowerCase()))) return c.id;
  const tagText = ` ${tags.join(" ").toLowerCase()} `;
  for (const c of sorted) if (c.title_keywords.some((k) => k.length > 3 && tagText.includes(k.toLowerCase()))) return c.id;
  if (hint) return careers.find((c) => c.slug === hint)?.id ?? null;
  return null;
}
