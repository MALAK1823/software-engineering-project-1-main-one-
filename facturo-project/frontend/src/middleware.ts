import { NextRequest, NextResponse } from "next/server";
import { checkCsrf, isMutatingMethod } from "@/lib/server/csrf";

const COOKIE = "facturo_session";
const PUBLIC_PATHS = ["/", "/login", "/forgot-password"];
const STATIC_EXT_RE = /\.(?:css|js|map|txt|ico|png|jpg|jpeg|gif|webp|svg|woff2?|ttf|eot)$/i;

function isPublic(pathname: string) {
  if (PUBLIC_PATHS.includes(pathname)) return true;
  if (pathname.startsWith("/api/auth/")) return true;
  if (pathname.startsWith("/_next/") || pathname === "/favicon.ico" || pathname.startsWith("/facturo")) return true;
  // Static assets only (never treat API routes as public just because they contain a dot).
  if (!pathname.startsWith("/api/") && STATIC_EXT_RE.test(pathname)) return true;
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

  // CSRF defense-in-depth for cookie-authenticated API mutations.
  if (pathname.startsWith("/api/") && isMutatingMethod(req.method)) {
    const csrf = checkCsrf(req);
    if (!csrf.ok) {
      return NextResponse.json(
        { ok: false, error: { code: "CSRF_BLOCKED", message: "Requête refusée." } },
        { status: 403 },
      );
    }
  }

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
