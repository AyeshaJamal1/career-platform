import { z } from "zod";
import { handler, HttpError, ok, parseBody } from "@/lib/api";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { one } from "@/lib/db";

const Body = z.object({
  name: z.string().trim().min(2).max(60),
  email: z.string().trim().toLowerCase().email().max(120),
  password: z.string().min(8, "Password must be at least 8 characters").max(100),
  ageGroup: z.enum(["15-17", "18-20", "21-23", "other"]),
  agree: z.literal(true, { errorMap: () => ({ message: "You must accept the terms" }) }),
});

export const POST = handler(async (req) => {
  const b = await parseBody(req, Body);
  const exists = await one(`SELECT 1 FROM users WHERE email=$1`, [b.email]);
  if (exists) throw new HttpError(409, "An account with this email already exists");
  const u = await one<{ id: number; name: string; role: "student" | "admin" }>(
    `INSERT INTO users (name, email, password_hash, age_group) VALUES ($1,$2,$3,$4) RETURNING id, name, role`,
    [b.name, b.email, await hashPassword(b.password), b.ageGroup],
  );
  await setSessionCookie(u!);
  return ok({ user: u }, 201);
});
