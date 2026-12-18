import { z } from "zod";
import { handler, HttpError, ok, parseBody, requireUser } from "@/lib/api";
import { one, query } from "@/lib/db";

const Body = z.object({
  careerSlug: z.string().max(80).nullable().optional(),
  ageGroup: z.enum(["15-17", "18-20", "21-23", "other"]).optional(),
  bio: z.string().max(500).optional(),
  skills: z.array(z.string().trim().min(1).max(40)).max(40).optional(),
  portfolioPublic: z.boolean().optional(),
});

export const PATCH = handler(async (req) => {
  const u = await requireUser();
  const b = await parseBody(req, Body);
  if (b.careerSlug !== undefined) {
    const c = b.careerSlug ? await one<{ id: number }>(`SELECT id FROM careers WHERE slug=$1`, [b.careerSlug]) : null;
    if (b.careerSlug && !c) throw new HttpError(404, "Unknown career");
    await query(`UPDATE users SET career_id=$1 WHERE id=$2`, [c?.id ?? null, u.id]);
  }
  if (b.ageGroup) await query(`UPDATE users SET age_group=$1 WHERE id=$2`, [b.ageGroup, u.id]);
  if (b.bio !== undefined) await query(`UPDATE users SET bio=$1 WHERE id=$2`, [b.bio, u.id]);
  if (b.skills) await query(`UPDATE users SET skills=$1 WHERE id=$2`, [[...new Set(b.skills)], u.id]);
  if (b.portfolioPublic !== undefined) await query(`UPDATE users SET portfolio_public=$1 WHERE id=$2`, [b.portfolioPublic, u.id]);
  return ok({ ok: true });
});
