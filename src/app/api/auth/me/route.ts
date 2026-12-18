import { handler, ok, requireUser } from "@/lib/api";
import { one } from "@/lib/db";

export const dynamic = "force-dynamic";

export const GET = handler(async () => {
  const s = await requireUser();
  const u = await one(
    `SELECT u.id, u.name, u.email, u.role, u.age_group, u.bio, u.skills, u.portfolio_public, c.slug AS career_slug, c.name AS career_name
     FROM users u LEFT JOIN careers c ON c.id=u.career_id WHERE u.id=$1`, [s.id]);
  return ok({ user: u });
});
