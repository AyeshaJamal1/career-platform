import { handler, HttpError, ok, rateLimit, requireUser } from "@/lib/api";
import { runSkillGapAgent } from "@/lib/ai/agent";

export const maxDuration = 60;

export const POST = handler(async () => {
  const u = await requireUser();
  await rateLimit(u.id, "agent", 10);
  try {
    return ok(await runSkillGapAgent(u.id));
  } catch (e) {
    if (String(e).includes("Choose a career")) throw new HttpError(400, "Choose a career path on your dashboard first.");
    throw e;
  }
});
