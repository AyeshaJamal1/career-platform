import { z } from "zod";
import { handler, HttpError, ok, parseBody } from "@/lib/api";
import { setSessionCookie, verifyPassword } from "@/lib/auth";
import { one } from "@/lib/db";

const Body = z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1) });

export const POST = handler(async (req) => {
  const b = await parseBody(req, Body);
  const u = await one<{ id: number; name: string; role: "student" | "admin"; password_hash: string }>(
    `SELECT id, name, role, password_hash FROM users WHERE email=$1`, [b.email]);
  if (!u || !(await verifyPassword(b.password, u.password_hash))) throw new HttpError(401, "Wrong email or password");
  await setSessionCookie(u);
  return ok({ user: { id: u.id, name: u.name, role: u.role } });
});
