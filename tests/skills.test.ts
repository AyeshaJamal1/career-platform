import { describe, expect, it } from "vitest";
import { extractSkillsByDictionary, normalizeSkill } from "@/lib/pipeline/skills";
import { classifyJob } from "@/lib/pipeline/classify";
import { CAREERS } from "@/lib/seed-data";

describe("skill normalisation", () => {
  it("maps aliases to one canonical name", () => {
    expect(normalizeSkill("JS")?.name).toBe("JavaScript");
    expect(normalizeSkill("reactjs")?.name).toBe("React");
    expect(normalizeSkill("Search Engine Optimization")?.name).toBe("SEO");
    expect(normalizeSkill("Regelungstechnik")?.name).toBe("Control Systems");
  });
  it("keeps unknown skills, title-cased, with the hinted category", () => {
    expect(normalizeSkill("event planning", "soft_skill")).toEqual({ name: "Event Planning", category: "soft_skill" });
  });
  it("rejects empty or absurd values", () => {
    expect(normalizeSkill("   ")).toBeNull();
    expect(normalizeSkill("x".repeat(80))).toBeNull();
  });
});

describe("dictionary extraction (offline fallback)", () => {
  it("finds skills, tools and qualifications without false positives", () => {
    const s = extractSkillsByDictionary("We need a developer with Python, SQL and Docker. Bachelor's degree in Computer Science. Good English. Experience with Google Ads is a plus.");
    const names = s.map((x) => x.name);
    expect(names).toEqual(expect.arrayContaining(["Python", "SQL", "Docker", "English", "Google Ads", "Bachelor's Degree"]));
    expect(names).not.toContain("Go");
  });
  it("understands German postings", () => {
    const names = extractSkillsByDictionary("Erfahrung mit SPS-Programmierung? Nein: Kenntnisse in EPLAN, Siemens TIA Portal und Deutschkenntnisse").map((x) => x.name);
    expect(names).toEqual(expect.arrayContaining(["EPLAN", "PLC", "German"]));
  });
});

describe("job classification", () => {
  const careers = CAREERS.map((c, i) => ({ id: i + 1, slug: c.slug, title_keywords: c.title_keywords }));
  const id = (slug: string) => careers.find((c) => c.slug === slug)!.id;
  it("routes titles to the right career", () => {
    expect(classifyJob("Senior Data Engineer (m/w/d)", [], careers)).toBe(id("data-science"));
    expect(classifyJob("Frontend Developer React", [], careers)).toBe(id("software-development"));
    expect(classifyJob("Elektroniker für Betriebstechnik", [], careers)).toBe(id("electrical-engineering"));
    expect(classifyJob("UX/UI Designer", [], careers)).toBe(id("ui-ux-design"));
    expect(classifyJob("Social Media Manager", [], careers)).toBe(id("digital-marketing"));
  });
  it("returns null for unrelated jobs, unless a search hint is given", () => {
    expect(classifyJob("Warehouse Associate", [], careers)).toBeNull();
    expect(classifyJob("Warehouse Associate", [], careers, "digital-marketing")).toBe(id("digital-marketing"));
  });
});
