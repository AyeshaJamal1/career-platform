import { NextResponse } from "next/server";
import { ZodError, type ZodSchema } from "zod";
import { currentUser, type SessionUser } from "./auth";
import { one } from "./db";

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export function ok(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

export function fail(status: number, message: string, details?: unknown) {
  return NextResponse.json({ error: message, details }, { status });
}

export async function requireUser(): Promise<SessionUser> {
  const u = await currentUser();
  if (!u) throw new HttpError(401, "Please log in");
  return u;
}

export async function requireAdmin(): Promise<SessionUser> {
  const u = await requireUser();
  if (u.role !== "admin") throw new HttpError(403, "Admins only");
  return u;
}

export async function parseBody<T>(req: Request, schema: ZodSchema<T>): Promise<T> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new HttpError(400, "Body must be JSON");
  }
  return schema.parse(body);
}

/** Simple per-user rate limit for AI endpoints, counted from the trace log. */
export async function rateLimit(userId: number, kind: string, perHour: number) {
  const r = await one<{ n: string }>(
    `SELECT count(*)::text AS n FROM ai_traces WHERE user_id=$1 AND kind=$2 AND created_at > now() - interval '1 hour'`,
    [userId, kind],
  );
  if (Number(r?.n ?? 0) >= perHour) throw new HttpError(429, `Limit reached: ${perHour} ${kind} requests per hour. Try again later.`);
}

/** Wraps a route handler with consistent error handling. */
export function handler<C = unknown>(fn: (req: Request, ctx: C) => Promise<Response>) {
  return async (req: Request, ctx: C) => {
    try {
      return await fn(req, ctx);
    } catch (e) {
      if (e instanceof HttpError) return fail(e.status, e.message);
      if (e instanceof ZodError) return fail(400, "Invalid input", e.flatten());
      console.error(e);
      return fail(500, "Something went wrong");
    }
  };
}
