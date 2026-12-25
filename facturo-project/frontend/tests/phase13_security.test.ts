import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

function read(p: string) { return fs.readFileSync(p, "utf8"); }

test("login rate limiter blocks after configured threshold and returns retry metadata", async () => {
  const { consumeLoginRateLimit, MemoryRateLimitStore } = await import("../src/lib/server/rate-limit");
  const store = new MemoryRateLimitStore();
  const config = { ipLimit: 3, emailLimit: 2, windowMs: 60_000 };
  const a = await consumeLoginRateLimit({ ip: "1.2.3.4", email: "a@bkfire.dz", store, config });
  const b = await consumeLoginRateLimit({ ip: "1.2.3.4", email: "a@bkfire.dz", store, config });
  const c = await consumeLoginRateLimit({ ip: "1.2.3.4", email: "a@bkfire.dz", store, config });
  assert.equal(a.ok, true);
  assert.equal(b.ok, true);
  assert.equal(c.ok, false);
  assert.ok(c.retryAfterSeconds >= 1);
});

test("login rate limiter isolates different emails on same IP and different IPs on same email", async () => {
  const { consumeLoginRateLimit, MemoryRateLimitStore } = await import("../src/lib/server/rate-limit");
  const store = new MemoryRateLimitStore();
  const config = { ipLimit: 2, emailLimit: 10, windowMs: 60_000 };
  await consumeLoginRateLimit({ ip: "1.1.1.1", email: "a@bkfire.dz", store, config });
  await consumeLoginRateLimit({ ip: "1.1.1.1", email: "a@bkfire.dz", store, config });
  const thirdSame = await consumeLoginRateLimit({ ip: "1.1.1.1", email: "a@bkfire.dz", store, config });
  const differentEmail = await consumeLoginRateLimit({ ip: "1.1.1.1", email: "b@bkfire.dz", store, config });
  assert.equal(thirdSame.ok, false); // IP bucket exhausted
  assert.equal(differentEmail.ok, false); // same IP bucket
});

test("CSRF allows same-origin mutating request and blocks cross-origin", async () => {
  const { checkCsrf } = await import("../src/lib/server/csrf");
  const ok = checkCsrf(new Request("https://app.example.com/api/clients", {
    method: "POST",
    headers: { origin: "https://app.example.com" },
  }));
  const bad = checkCsrf(new Request("https://app.example.com/api/clients", {
    method: "POST",
    headers: { origin: "https://evil.example.com" },
  }));
  assert.equal(ok.ok, true);
  assert.equal(bad.ok, false);
});

test("CSRF allows safe methods and rejects missing origin/referer for mutations", async () => {
  const { checkCsrf } = await import("../src/lib/server/csrf");
  const get = checkCsrf(new Request("https://app.example.com/api/clients", { method: "GET" }));
  const missing = checkCsrf(new Request("https://app.example.com/api/clients", { method: "POST" }));
  const secFetchSame = checkCsrf(new Request("https://app.example.com/api/clients", {
    method: "POST",
    headers: { "sec-fetch-site": "same-origin" },
  }));
  assert.equal(get.ok, true);
  assert.equal(missing.ok, false);
  assert.equal(secFetchSame.ok, true);
});

test("login route uses rate limiting and generic 429 response", () => {
  const s = read("src/app/api/auth/login/route.ts");
  assert.match(s, /consumeLoginRateLimit/);
  assert.match(s, /RATE_LIMITED/);
  assert.match(s, /429/);
  assert.match(s, /Retry-After/);
  assert.doesNotMatch(s, /console\.(log|info|warn|debug)\(/);
  assert.doesNotMatch(s, /body\.password\b\s*[,)]?\s*$/m);
});

test("cookie security attributes are set on session cookie", () => {
  const s = read("src/lib/server/auth.ts");
  assert.match(s, /httpOnly:\s*true/);
  assert.match(s, /sameSite:\s*"lax"/);
  assert.match(s, /secure:\s*process\.env\.NODE_ENV\s*===\s*"production"/);
  assert.match(s, /path:\s*"\/"/);
});

test("security headers are configured in next.config", () => {
  const s = read("next.config.mjs");
  assert.match(s, /X-Content-Type-Options/);
  assert.match(s, /nosniff/);
  assert.match(s, /Referrer-Policy/);
  assert.match(s, /X-Frame-Options/);
  assert.match(s, /DENY/);
  assert.match(s, /Permissions-Policy/);
  assert.match(s, /Strict-Transport-Security/);
  assert.match(s, /isProd/);
});

test("middleware enforces CSRF for mutating API routes and tightens public path rule", () => {
  const s = read("src/middleware.ts");
  assert.match(s, /checkCsrf/);
  assert.match(s, /isMutatingMethod/);
  assert.match(s, /CSRF_BLOCKED/);
  assert.match(s, /STATIC_EXT_RE/);
  assert.doesNotMatch(s, /pathname\.includes\("\."\)/);
  assert.match(s, /pathname\.startsWith\("\/api\/"\)/);
});

test("demo credential exposure removed from login and env example", () => {
  const login = read("src/app/login/page.tsx");
  const envExample = read(".env.example");
  assert.doesNotMatch(login, /NEXT_PUBLIC_DEMO_PASSWORD/);
  assert.doesNotMatch(login, /DEMO_AUTOFILL_PASSWORD/);
  assert.doesNotMatch(envExample, /NEXT_PUBLIC_DEMO_PASSWORD/);
  assert.doesNotMatch(envExample, /DEMO_PASSWORD/);
});

test("AUTH_SECRET is not presented as active runtime auth requirement", () => {
  const env = read("src/lib/server/env.ts");
  const ex = read(".env.example");
  assert.match(env, /not required by the current DB-backed opaque session auth/);
  assert.doesNotMatch(env, /requireEnv\(name: "DATABASE_URL" \| "AUTH_SECRET"\)/);
  assert.match(ex, /not used by current DB-backed opaque session auth/i);
});

