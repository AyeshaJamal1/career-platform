import { aiEnabled } from "../config";
import { one } from "../db";
import { retrieve } from "../indexer";
import { compareSkills, demandOrRoadmap, getStudentProfile } from "../profile";
import { embedQuery } from "./embeddings";
import { generate, parseJsonLoose, type FunctionDeclaration, type GeminiContent, type GeminiPart } from "./gemini";
import { Trace } from "./trace";

export interface SkillGapReport {
  readiness_score: number;
  coverage: number;
  basis: "job-postings" | "roadmap";
  postings_analysed: number;
  summary: string;
  strengths: string[];
  gaps: { skill: string; demand_pct?: number; why: string; resource?: { title: string; url: string } }[];
  next_steps: string[];
  mode: "gemini-agent" | "offline-workflow";
  tool_calls: { name: string; args: unknown }[];
}

export const AGENT_SYSTEM = `You are a skill-gap analysis agent on a career-preparation platform for students aged 15-23.
Goal: compare ONE student's current skills and progress with what employers in their chosen career actually ask for, then give a short, encouraging, specific action plan.
Work step by step using the tools:
1. get_student_profile  2. get_industry_demand  3. compare_skills  4. search_resources for the 2-4 most important missing skills.
Only recommend resources returned by search_resources (use their exact url). Base the score on compare_skills coverage plus roadmap progress and portfolio.
When finished, reply with ONLY this JSON (no markdown):
{"readiness_score": <0-100>, "summary": "<2-3 sentences>", "strengths": ["..."], "gaps": [{"skill":"...","demand_pct":<number>,"why":"<1 sentence>","resource":{"title":"...","url":"..."}}], "next_steps": ["<3-5 concrete steps>"]}`;

export const AGENT_TOOLS: FunctionDeclaration[] = [
  { name: "get_student_profile", description: "Returns the student's chosen career, declared skills, roadmap progress and portfolio items.", parameters: { type: "object", properties: {} } },
  { name: "get_industry_demand", description: "Returns the most requested skills/tools/qualifications for the student's career with the share of job postings that mention each.", parameters: { type: "object", properties: { limit: { type: "integer", description: "How many items (default 20)" } } } },
  { name: "compare_skills", description: "Compares the student's skills against industry demand. Returns coverage % plus matched and missing skills weighted by demand.", parameters: { type: "object", properties: {} } },
  { name: "search_resources", description: "Semantic search over the curated learning-resource library. Use it to find a course/tutorial/certification for a missing skill.", parameters: { type: "object", properties: { query: { type: "string", description: "What to learn, e.g. 'learn SQL for beginners'" } }, required: ["query"] } },
];

type Ctx = Awaited<ReturnType<typeof buildContext>>;

async function buildContext(userId: number) {
  const profile = await getStudentProfile(userId);
  if (!profile?.career) return null;
  const demand = await demandOrRoadmap(profile.career.id);
  const comparison = compareSkills(profile.skills, demand.skills);
  return { profile, demand, comparison };
}

async function runTool(name: string, args: Record<string, unknown>, ctx: NonNullable<Ctx>, seenUrls: Set<string>) {
  switch (name) {
    case "get_student_profile": {
      const p = ctx.profile;
      return { career: p.career?.name, age_group: p.ageGroup, skills: p.skills, roadmap_progress_pct: p.progressPct,
        roadmap: p.roadmap.map((s) => `${s.title} [${s.status}]`), portfolio: p.portfolio.map((x) => `${x.kind}: ${x.title} (${x.skills.join(", ")})`) };
    }
    case "get_industry_demand": {
      const limit = Math.min(Number(args.limit ?? 20) || 20, 40);
      return { basis: ctx.demand.basis, postings_analysed: ctx.demand.total, last_updated: ctx.demand.lastUpdated,
        items: ctx.demand.skills.slice(0, limit).map((s) => ({ name: s.name, category: s.category, pct_of_postings: Math.round(s.share * 100) })) };
    }
    case "compare_skills":
      return ctx.comparison;
    case "search_resources": {
      const q = String(args.query ?? "").slice(0, 200);
      const { vector, model } = await embedQuery(q);
      const rows = await retrieve(vector, model, 5, { sourceType: "resource", careerId: ctx.profile.career!.id });
      return rows.map((r) => {
        if (r.url) seenUrls.add(r.url);
        return { title: r.title, url: r.url, about: r.content.slice(0, 220), relevance: Number(r.score.toFixed(3)) };
      });
    }
    default:
      return { error: `unknown tool ${name}` };
  }
}

function sanitize(report: any, ctx: NonNullable<Ctx>, seenUrls: Set<string>): Omit<SkillGapReport, "mode" | "tool_calls"> {
  const arr = (x: unknown) => (Array.isArray(x) ? x : []);
  return {
    readiness_score: Math.max(0, Math.min(100, Math.round(Number(report?.readiness_score ?? ctx.comparison.coverage) || 0))),
    coverage: ctx.comparison.coverage,
    basis: ctx.demand.basis,
    postings_analysed: ctx.demand.total,
    summary: String(report?.summary ?? "").slice(0, 800),
    strengths: arr(report?.strengths).map(String).slice(0, 6),
    gaps: arr(report?.gaps).slice(0, 6).map((g: any) => ({
      skill: String(g?.skill ?? ""),
      demand_pct: g?.demand_pct != null ? Number(g.demand_pct) : undefined,
      why: String(g?.why ?? ""),
      // Guardrail: only keep links the agent actually retrieved (prevents hallucinated URLs).
      resource: g?.resource?.url && seenUrls.has(String(g.resource.url)) ? { title: String(g.resource.title ?? ""), url: String(g.resource.url) } : undefined,
    })).filter((g) => g.skill),
    next_steps: arr(report?.next_steps).map(String).slice(0, 6),
  };
}

/** Deterministic workflow used when no LLM key is configured. Same tools, fixed plan. */
async function offlineWorkflow(ctx: NonNullable<Ctx>, trace: Trace, seenUrls: Set<string>) {
  const calls: { name: string; args: unknown }[] = [];
  const call = async (name: string, args: Record<string, unknown> = {}) => {
    calls.push({ name, args });
    return trace.step("tool", name, args, () => runTool(name, args, ctx, seenUrls));
  };
  await call("get_student_profile");
  await call("get_industry_demand");
  const cmp = (await call("compare_skills")) as NonNullable<Ctx>["comparison"];
  const gaps = [];
  for (const m of cmp.missing.slice(0, 4)) {
    const res = (await call("search_resources", { query: `learn ${m.skill}` })) as { title: string; url: string }[];
    const why = ctx.demand.basis === "job-postings"
      ? `Mentioned in about ${m.share}% of the ${ctx.demand.total} analysed job postings.`
      : `A core skill on the ${ctx.profile.career!.name} roadmap (no job-posting data yet).`;
    gaps.push({ skill: m.skill, demand_pct: ctx.demand.basis === "job-postings" ? m.share : undefined, why, resource: res[0] });
  }
  const score = Math.round(cmp.coverage * 0.7 + ctx.profile.progressPct * 0.2 + Math.min(ctx.profile.portfolio.length, 3) * 10 / 3);
  return {
    report: {
      readiness_score: score,
      summary: `You currently cover about ${cmp.coverage}% of the most-demanded skills for ${ctx.profile.career!.name}, and you've completed ${ctx.profile.progressPct}% of the roadmap.`,
      strengths: cmp.matched.map((m) => m.skill),
      gaps,
      next_steps: [
        ...gaps.slice(0, 3).map((g) => `Start learning ${g.skill}${g.resource ? ` with "${g.resource.title}"` : ""}.`),
        "Add a portfolio project that uses one of these skills.",
      ],
    },
    calls,
  };
}

export async function runSkillGapAgent(userId: number): Promise<SkillGapReport> {
  const trace = new Trace("agent", "skill-gap-agent", userId, { userId });
  try {
    const ctx = await buildContext(userId);
    if (!ctx) throw new Error("Choose a career path on your dashboard first.");
    const seenUrls = new Set<string>();
    let report: any;
    let calls: { name: string; args: unknown }[] = [];

    if (!aiEnabled()) {
      trace.model = "offline-workflow";
      ({ report, calls } = await offlineWorkflow(ctx, trace, seenUrls));
    } else {
      const contents: GeminiContent[] = [{ role: "user", parts: [{ text: "Analyse my readiness for my chosen career and give me my action plan." }] }];
      for (let i = 0; i < 8; i++) {
        const r = await trace.step("llm", `agent-turn-${i + 1}`, { turn: i + 1 }, () => generate({ system: AGENT_SYSTEM, contents, tools: AGENT_TOOLS, temperature: 0.2 }),
          (r) => ({ text: r.text.slice(0, 1500), calls: r.parts.filter((p) => p.functionCall).map((p) => p.functionCall), usage: r.usage }));
        trace.model = r.model;
        contents.push(r.content);
        const fcs = r.parts.filter((p) => p.functionCall);
        if (!fcs.length) {
          report = parseJsonLoose(r.text);
          break;
        }
        const responses: GeminiPart[] = [];
        for (const p of fcs) {
          const { name, args = {} } = p.functionCall!;
          calls.push({ name, args });
          const result = await trace.step("tool", name, args, () => runTool(name, args, ctx, seenUrls));
          responses.push({ functionResponse: { name, response: { result } } });
        }
        contents.push({ role: "user", parts: responses });
      }
      if (!report) {
        // The model didn't finish cleanly; fall back to the deterministic workflow so the user still gets a result.
        ({ report, calls } = await offlineWorkflow(ctx, trace, seenUrls));
      }
    }
    const out: SkillGapReport = { ...sanitize(report, ctx, seenUrls), mode: aiEnabled() ? "gemini-agent" : "offline-workflow", tool_calls: calls };
    await trace.end(out);
    const last = await one<{ id: number }>(`SELECT id FROM ai_traces WHERE user_id=$1 AND kind='agent' ORDER BY id DESC LIMIT 1`, [userId]);
    return { ...out, ...(last ? { trace_id: last.id } : {}) } as SkillGapReport;
  } catch (e) {
    await trace.end(null, e);
    throw e;
  }
}
