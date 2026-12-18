import { aiEnabled } from "../config";
import { generate, parseJsonLoose } from "../ai/gemini";
import { extractSkillsByDictionary, normalizeSkill, type SkillCategory } from "./skills";

export interface JobForExtraction {
  id: number;
  title: string;
  description: string;
}
export type Extracted = Map<number, { name: string; category: SkillCategory }[]>;

export const EXTRACTION_SYSTEM = `You extract hiring requirements from job postings for a career-guidance platform used by students.
For each posting return the concrete requirements an applicant needs. Categories:
- "skill": technical skills or knowledge areas (e.g. Python, SEO, circuit design, machine learning)
- "tool": named software, platforms or equipment (e.g. Figma, AWS, MATLAB, Google Ads)
- "qualification": degrees, certifications, licences, years of experience levels (e.g. "Bachelor's Degree", "PEC Registration")
- "soft_skill": soft skills and spoken languages (e.g. Communication, German)
Rules: use short canonical English names (translate German), 1-4 words each, no duplicates, max 15 items per posting, ignore benefits and company perks.
Return JSON: {"jobs":[{"id":<number>,"requirements":[{"name":"...","category":"skill|tool|qualification|soft_skill"}]}]}`;

function dedupe(list: { name: string; category: SkillCategory }[]) {
  const m = new Map<string, { name: string; category: SkillCategory }>();
  for (const s of list) if (!m.has(s.name.toLowerCase())) m.set(s.name.toLowerCase(), s);
  return [...m.values()];
}

/** Extracts requirements for a batch of jobs with the LLM; falls back to the dictionary per job. */
export async function extractBatch(jobs: JobForExtraction[]): Promise<{ result: Extracted; mode: "llm" | "dictionary"; usage?: { input: number; output: number } }> {
  const result: Extracted = new Map();
  if (!aiEnabled()) {
    for (const j of jobs) result.set(j.id, dedupe(extractSkillsByDictionary(`${j.title}\n${j.description}`)));
    return { result, mode: "dictionary" };
  }
  const payload = jobs.map((j) => ({ id: j.id, title: j.title, text: j.description.slice(0, 2500) }));
  const r = await generate({
    system: EXTRACTION_SYSTEM,
    contents: [{ role: "user", parts: [{ text: JSON.stringify({ jobs: payload }) }] }],
    json: true,
    temperature: 0,
  });
  const parsed = parseJsonLoose<{ jobs?: { id: number; requirements?: { name: string; category: string }[] }[] }>(r.text);
  for (const j of jobs) {
    const found = parsed?.jobs?.find((x) => Number(x.id) === j.id);
    const list = (found?.requirements ?? [])
      .map((s) => normalizeSkill(String(s.name ?? ""), String(s.category ?? "")))
      .filter((x): x is { name: string; category: SkillCategory } => !!x);
    result.set(j.id, dedupe(list.length ? list : extractSkillsByDictionary(`${j.title}\n${j.description}`)));
  }
  return { result, mode: "llm", usage: r.usage };
}
