import { z } from "zod";
import { handler, ok, parseBody, rateLimit, requireUser } from "@/lib/api";
import { one } from "@/lib/db";
import { askAdvisor } from "@/lib/ai/advisor";

export const maxDuration = 60;

const Body = z.object({
  message: z.string().trim().min(2).max(1000),
  history: z.array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().max(4000) })).max(12).default([]),
});

export const POST = handler(async (req) => {
  const u = await requireUser();
  await rateLimit(u.id, "chat", 40);
  const b = await parseBody(req, Body);
  const c = await one<{ name: string }>(`SELECT c.name FROM users u JOIN careers c ON c.id=u.career_id WHERE u.id=$1`, [u.id]);
  const r = await askAdvisor({ userId: u.id, message: b.message, history: b.history, careerName: c?.name ?? null });
  return ok(r);
});
