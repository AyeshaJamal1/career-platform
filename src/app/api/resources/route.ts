import { z } from "zod";
import { handler, HttpError, ok, parseBody, requireUser } from "@/lib/api";
import { one, query } from "@/lib/db";
import { listResources } from "@/lib/resources";
import { syncKnowledge } from "@/lib/indexer";

export const dynamic = "force-dynamic";

export const GET = handler(async (req) => {
  const u = new URL(req.url).searchParams;
  const data = await listResources({
    career: u.get("career") || undefined,
    type: u.get("type") || undefined,
    level: u.get("level") || undefined,
    free: u.get("free") === "1",
    q: u.get("q") || undefined,
  });
  return ok(data);
});

const Body = z.object({
  title: z.string().trim().min(3).max(150),
  url: z.string().trim().url().max(500).refine((s) => /^https?:\/\//.test(s), "Must be http(s)"),
  type: z.enum(["course", "certification", "tutorial", "roadmap", "article", "video", "tool", "community", "book"]),
  provider: z.string().trim().max(100).default(""),
  level: z.enum(["beginner", "intermediate", "advanced"]).default("beginner"),
  isFree: z.boolean().default(true),
  description: z.string().trim().max(600).default(""),
  careerSlug: z.string().max(80).nullable().optional(),
});

/** Students suggest resources (pending review); admins add them directly. */
export const POST = handler(async (req) => {
  const user = await requireUser();
  const b = await parseBody(req, Body);
  const career = b.careerSlug ? await one<{ id: number }>(`SELECT id FROM careers WHERE slug=$1`, [b.careerSlug]) : null;
  if (await one(`SELECT 1 FROM resources WHERE url=$1`, [b.url])) throw new HttpError(409, "That link is already in the library");
  const status = user.role === "admin" ? "approved" : "pending";
  const [r] = await query(
    `INSERT INTO resources (career_id, title, url, type, provider, level, is_free, description, status, submitted_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id, status`,
    [career?.id ?? null, b.title, b.url, b.type, b.provider, b.level, b.isFree, b.description, status, user.id],
  );
  if (status === "approved") await syncKnowledge().catch((e) => console.error(e));
  return ok({ resource: r }, 201);
});
