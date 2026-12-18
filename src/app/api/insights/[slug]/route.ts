import { handler, HttpError, ok } from "@/lib/api";
import { one } from "@/lib/db";
import { careerDemand, recentPostings, sourceBreakdown } from "@/lib/insights";

export const dynamic = "force-dynamic";

export const GET = handler(async (_req, ctx: { params: Promise<{ slug: string }> }) => {
  const { slug } = await ctx.params;
  const c = await one<{ id: number; name: string }>(`SELECT id, name FROM careers WHERE slug=$1`, [slug]);
  if (!c) throw new HttpError(404, "Career not found");
  const [demand, postings, sources] = await Promise.all([careerDemand(c.id, 40), recentPostings(c.id, 10), sourceBreakdown(c.id)]);
  return ok({ career: c.name, ...demand, postings, sources });
});
