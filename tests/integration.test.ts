import { beforeAll, describe, expect, it } from "vitest";
import { one, query } from "@/lib/db";
import { runPipeline } from "@/lib/pipeline/run";
import { careerDemand } from "@/lib/insights";
import { askAdvisor } from "@/lib/ai/advisor";
import { runSkillGapAgent } from "@/lib/ai/agent";
import { listResources } from "@/lib/resources";
import type { RawJob } from "@/lib/pipeline/sources";

const job = (id: string, title: string, description: string): RawJob => ({
  source: "test", externalId: id, title, company: "Acme", location: "Remote", url: `https://example.com/${id}`, description, tags: [], postedAt: new Date().toISOString(),
});

const FAKE_JOBS = [
  job("1", "Junior Data Analyst", "Requirements: SQL, Python, Excel and Power BI. Bachelor's degree. Good communication."),
  job("2", "Data Scientist", "Python, machine learning, statistics, SQL. Master's degree preferred."),
  job("3", "Data Analyst Intern", "SQL and Tableau, Excel. English required."),
  job("4", "Frontend Developer", "React, TypeScript, CSS, Git."),
  job("5", "Elektroingenieur (m/w/d)", "Kenntnisse in EPLAN und SPS, Deutschkenntnisse"),
  job("6", "Barista", "Coffee."),
];

let studentId: number;

beforeAll(async () => {
  const s = await one<{ id: number }>(`INSERT INTO users (name, email, password_hash, age_group) VALUES ('Sara','sara@test.dev','x','15-17') RETURNING id`);
  studentId = s!.id;
});

describe("database seed", () => {
  it("creates careers, roadmaps and resources", async () => {
    const r = await one<{ c: number; s: number; r: number }>(`SELECT (SELECT count(*)::int FROM careers) c, (SELECT count(*)::int FROM roadmap_steps) s, (SELECT count(*)::int FROM resources) r`);
    expect(r!.c).toBe(5);
    expect(r!.s).toBe(40);
    expect(r!.r).toBeGreaterThan(50);
  });
  it("creates the local admin account", async () => {
    expect(await one(`SELECT 1 FROM users WHERE role='admin'`)).toBeTruthy();
  });
});

describe("industry tracker pipeline", () => {
  it("ingests, classifies, extracts and indexes", async () => {
    const r: any = await runPipeline({ trigger: "test", fetchers: { arbeitnow: async () => FAKE_JOBS, remotive: async () => [] } });
    expect(r.inserted).toBe(5);
    expect(r.unclassified).toBe(1);
    expect(r.processed).toBe(5);
    expect(r.mode).toBe("dictionary");
    const data = await one<{ id: number }>(`SELECT id FROM careers WHERE slug='data-science'`);
    const d = await careerDemand(data!.id);
    expect(d.total).toBe(3);
    const sql = d.skills.find((s) => s.name === "SQL")!;
    expect(sql.share).toBeCloseTo(1);
    const insight = await one(`SELECT content FROM knowledge_chunks WHERE source_type='insight' AND source_key='data-science'`);
    expect(insight!.content).toContain("SQL (100%)");
  });
  it("is idempotent (no duplicate postings)", async () => {
    const r: any = await runPipeline({ trigger: "test", fetchers: { arbeitnow: async () => FAKE_JOBS, remotive: async () => [] } });
    expect(r.inserted).toBe(0);
    expect(r.processed).toBe(0);
  });
  it("records a pipeline run and a trace", async () => {
    expect((await query(`SELECT * FROM pipeline_runs WHERE status='ok'`)).length).toBeGreaterThanOrEqual(2);
    expect(await one(`SELECT 1 FROM ai_traces WHERE kind='pipeline'`)).toBeTruthy();
  });
});

describe("RAG + semantic search", () => {
  it("every chunk is embedded", async () => {
    expect(await one(`SELECT 1 FROM knowledge_chunks WHERE embedding IS NULL`)).toBeNull();
  });
  it("semantic resource search returns relevant results", async () => {
    const r = await listResources({ q: "learn SQL queries" });
    expect(r.semantic).toBe(true);
    expect(r.results.slice(0, 5).map((x) => x.title).join(" ")).toMatch(/SQL/);
  });
  it("advisor answers with sources and logs a trace", async () => {
    const a = await askAdvisor({ userId: studentId, message: "How do I start learning SEO?" });
    expect(a.mode).toBe("offline");
    expect(a.sources.length).toBeGreaterThan(0);
    expect(a.sources.map((s) => s.title).join(" ")).toMatch(/SEO/i);
    const t = await one(`SELECT steps FROM ai_traces WHERE kind='chat' AND user_id=$1 ORDER BY id DESC`, [studentId]);
    expect((t!.steps as any[]).map((s) => s.type)).toEqual(["embed", "retrieve"]);
  });
});

describe("skill-gap agent", () => {
  it("requires a career", async () => {
    await expect(runSkillGapAgent(studentId)).rejects.toThrow(/career/i);
  });
  it("compares the profile with demand and recommends retrieved resources", async () => {
    await query(`UPDATE users SET career_id=(SELECT id FROM careers WHERE slug='data-science'), skills=$2 WHERE id=$1`, [studentId, ["Python"]]);
    await query(`INSERT INTO portfolio_items (user_id, kind, title, skills) VALUES ($1,'project','Cricket stats',$2)`, [studentId, ["Excel"]]);
    const r = await runSkillGapAgent(studentId);
    expect(r.mode).toBe("offline-workflow");
    expect(r.basis).toBe("job-postings");
    expect(r.strengths).toEqual(expect.arrayContaining(["Python", "Excel"]));
    expect(r.gaps[0].skill).toBe("SQL");
    expect(r.gaps.every((g) => !g.resource || g.resource.url.startsWith("http"))).toBe(true);
    expect(r.tool_calls.map((c) => c.name).slice(0, 3)).toEqual(["get_student_profile", "get_industry_demand", "compare_skills"]);
  });
});
