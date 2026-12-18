import { PortfolioItem as Item } from "@/lib/schemas";
import { handler, ok, parseBody, requireUser } from "@/lib/api";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

export const GET = handler(async () => {
  const u = await requireUser();
  const items = await query(`SELECT id, kind, title, description, url, skills, achieved_on::text, created_at FROM portfolio_items WHERE user_id=$1 ORDER BY coalesce(achieved_on, created_at::date) DESC, id DESC`, [u.id]);
  return ok({ items });
});

export const POST = handler(async (req) => {
  const u = await requireUser();
  const b = await parseBody(req, Item);
  const [item] = await query(
    `INSERT INTO portfolio_items (user_id, kind, title, description, url, skills, achieved_on) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id`,
    [u.id, b.kind, b.title, b.description, b.url ?? null, [...new Set(b.skills)], b.achievedOn ?? null]);
  return ok({ item }, 201);
});
