import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

const PROTECTED = ["/dashboard", "/advisor", "/skill-gap", "/portfolio", "/admin"];

function secret() {
  return new TextEncoder().encode(process.env.JWT_SECRET || "local-dev-secret-not-for-production-use-0123456789");
}

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;
  if (!PROTECTED.some((p) => path === p || path.startsWith(p + "/"))) return NextResponse.next();
  const token = req.cookies.get("session")?.value;
  let role: string | undefined;
  if (token) {
    try {
      role = String((await jwtVerify(token, secret())).payload.role);
    } catch {}
  }
  if (!role) {
    const url = new URL("/login", req.url);
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }
  if (path.startsWith("/admin") && role !== "admin") return NextResponse.redirect(new URL("/dashboard", req.url));
  return NextResponse.next();
}

export const config = { matcher: ["/dashboard/:path*", "/advisor/:path*", "/skill-gap/:path*", "/portfolio/:path*", "/admin/:path*"] };
