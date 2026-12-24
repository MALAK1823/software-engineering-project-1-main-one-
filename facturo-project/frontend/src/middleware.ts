import { NextRequest, NextResponse } from "next/server";

const COOKIE = "facturo_session";
const PUBLIC_PATHS = ["/", "/login", "/forgot-password"];

function isPublic(pathname: string) {
  if (PUBLIC_PATHS.includes(pathname)) return true;
  if (pathname.startsWith("/api/auth/")) return true;
  if (pathname.startsWith("/_next/") || pathname.startsWith("/favicon") || pathname.startsWith("/facturo")) return true;
  if (pathname.includes(".")) return true;
  return false;
}

function hasSessionCookie(req: NextRequest) {
  const token = req.cookies.get(COOKIE)?.value;
  // Lightweight presence/shape check only. Full server-side session validation
  // (DB existence, expiry, revocation, active user) happens in API handlers.
  return typeof token === "string" && token.length >= 20;
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (isPublic(pathname)) return NextResponse.next();

  const ok = hasSessionCookie(req);
  if (ok) return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return NextResponse.json(
      { ok: false, error: { code: "UNAUTHORIZED", message: "Authentification requise." } },
      { status: 401 }
    );
  }

  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.searchParams.set("next", pathname);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
