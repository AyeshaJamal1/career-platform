import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { jwtSecret } from "./config";
import { one } from "./db";

export const SESSION_COOKIE = "session";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export interface SessionUser {
  id: number;
  role: "student" | "admin";
  name: string;
}

export async function hashPassword(pw: string) {
  return bcrypt.hash(pw, 10);
}

export async function verifyPassword(pw: string, hash: string) {
  return bcrypt.compare(pw, hash);
}

export async function signSession(u: SessionUser) {
  return new SignJWT({ role: u.role, name: u.name })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(u.id))
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(jwtSecret());
}

export async function verifySession(token: string | undefined): Promise<SessionUser | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, jwtSecret());
    return { id: Number(payload.sub), role: payload.role as SessionUser["role"], name: String(payload.name ?? "") };
  } catch {
    return null;
  }
}

export async function setSessionCookie(u: SessionUser) {
  const token = await signSession(u);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function clearSessionCookie() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** Reads the session cookie and confirms the user still exists (role is re-read from the DB). */
export async function currentUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const s = await verifySession(token);
  if (!s) return null;
  const u = await one<{ id: number; role: SessionUser["role"]; name: string }>(
    `SELECT id, role, name FROM users WHERE id=$1`,
    [s.id],
  );
  return u ? { id: u.id, role: u.role, name: u.name } : null;
}
