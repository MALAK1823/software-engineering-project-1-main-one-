export const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export function isMutatingMethod(method: string): boolean {
  return MUTATING_METHODS.has(method.toUpperCase());
}

function normalizeOrigin(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
}

export function getAllowedOrigins(reqUrl: string, appUrl?: string | null): Set<string> {
  const allowed = new Set<string>();
  const reqOrigin = normalizeOrigin(reqUrl);
  if (reqOrigin) allowed.add(reqOrigin);
  const configured = normalizeOrigin(appUrl ?? process.env.APP_URL);
  if (configured) allowed.add(configured);
  // Local dev convenience: allow localhost/127.0.0.1 equivalents for same port.
  if (reqOrigin) {
    try {
      const u = new URL(reqOrigin);
      if (u.hostname === "localhost" || u.hostname === "127.0.0.1") {
        const alt = new URL(reqOrigin);
        alt.hostname = u.hostname === "localhost" ? "127.0.0.1" : "localhost";
        allowed.add(alt.origin);
      }
    } catch {
      // ignore
    }
  }
  return allowed;
}

export type CsrfCheckResult =
  | { ok: true; reason: "safe_method" | "origin_match" | "referer_match" | "sec_fetch_same_origin" }
  | { ok: false; reason: "missing_origin" | "origin_mismatch" | "referer_mismatch" | "cross_site" };

export function checkCsrf(req: Request, opts?: { appUrl?: string | null }): CsrfCheckResult {
  if (!isMutatingMethod(req.method)) return { ok: true, reason: "safe_method" };

  const allowed = getAllowedOrigins(req.url, opts?.appUrl);
  const origin = normalizeOrigin(req.headers.get("origin"));
  if (origin) {
    return allowed.has(origin)
      ? { ok: true, reason: "origin_match" }
      : { ok: false, reason: "origin_mismatch" };
  }

  const referer = normalizeOrigin(req.headers.get("referer"));
  if (referer) {
    return allowed.has(referer)
      ? { ok: true, reason: "referer_match" }
      : { ok: false, reason: "referer_mismatch" };
  }

  // Browser-set fallback when Origin/Referer are absent.
  const secFetchSite = req.headers.get("sec-fetch-site")?.toLowerCase();
  if (secFetchSite === "same-origin" || secFetchSite === "none") {
    return { ok: true, reason: "sec_fetch_same_origin" };
  }
  if (secFetchSite && secFetchSite !== "same-origin" && secFetchSite !== "none") {
    return { ok: false, reason: "cross_site" };
  }

  // No trustworthy origin signal on a mutating API request: reject.
  return { ok: false, reason: "missing_origin" };
}
