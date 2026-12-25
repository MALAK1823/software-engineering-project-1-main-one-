
type RateLimitResult = {
  ok: boolean;
  remaining: number;
  resetAt: number;
  retryAfterSeconds: number;
};

export interface RateLimitStore {
  consume(key: string, limit: number, windowMs: number): Promise<RateLimitResult>;
}

type MemoryEntry = { count: number; resetAt: number };

export class MemoryRateLimitStore implements RateLimitStore {
  private readonly store = new Map<string, MemoryEntry>();

  async consume(key: string, limit: number, windowMs: number): Promise<RateLimitResult> {
    const now = Date.now();
    const existing = this.store.get(key);
    const entry = !existing || existing.resetAt <= now ? { count: 0, resetAt: now + windowMs } : existing;
    entry.count += 1;
    this.store.set(key, entry);

    // Best-effort cleanup to avoid unbounded growth in long-lived dev processes.
    if (this.store.size > 5000) {
      for (const [k, v] of this.store) {
        if (v.resetAt <= now) this.store.delete(k);
      }
    }

    const remaining = Math.max(0, limit - entry.count);
    const retryAfterSeconds = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
    return { ok: entry.count <= limit, remaining, resetAt: entry.resetAt, retryAfterSeconds };
  }

  // Visible for tests.
  clear() {
    this.store.clear();
  }
}

export class UpstashRateLimitStore implements RateLimitStore {
  constructor(
    private readonly url: string,
    private readonly token: string,
  ) {}

  async consume(key: string, limit: number, windowMs: number): Promise<RateLimitResult> {
    const now = Date.now();
    const bucket = Math.floor(now / windowMs);
    const redisKey = `rl:${key}:${bucket}`;
    const windowSeconds = Math.ceil(windowMs / 1000);
    // Upstash REST pipeline: INCR + EXPIRE (idempotent TTL refresh is acceptable for fixed window).
    const res = await fetch(`${this.url}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", redisKey],
        ["EXPIRE", redisKey, windowSeconds, "NX"],
      ]),
      cache: "no-store",
    });
    if (!res.ok) {
      throw new Error(`Rate limit store unavailable (${res.status})`);
    }
    const data = (await res.json()) as Array<{ result?: number; error?: string }>;
    const count = Number(data?.[0]?.result);
    if (!Number.isFinite(count)) throw new Error("Rate limit store returned invalid result");
    const resetAt = (bucket + 1) * windowMs;
    const remaining = Math.max(0, limit - count);
    const retryAfterSeconds = Math.max(1, Math.ceil((resetAt - now) / 1000));
    return { ok: count <= limit, remaining, resetAt, retryAfterSeconds };
  }
}

function createDefaultStore(): RateLimitStore {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (url && token) return new UpstashRateLimitStore(url, token);
  // Fallback: best-effort single-instance only (NOT shared across instances).
  return new MemoryRateLimitStore();
}

type GlobalRateLimit = typeof globalThis & { __facturoRateLimitStore?: RateLimitStore };
const g = globalThis as GlobalRateLimit;

export function getRateLimitStore(): RateLimitStore {
  if (!g.__facturoRateLimitStore) g.__facturoRateLimitStore = createDefaultStore();
  return g.__facturoRateLimitStore;
}

export function __setRateLimitStoreForTests(store: RateLimitStore | undefined) {
  g.__facturoRateLimitStore = store;
}

export type LoginRateLimitConfig = {
  ipLimit: number;
  emailLimit: number;
  windowMs: number;
};

export const DEFAULT_LOGIN_RATE_LIMIT: LoginRateLimitConfig = {
  ipLimit: 20,
  emailLimit: 10,
  windowMs: 15 * 60 * 1000,
};

function normalizeEmail(email: string) {
  return email.trim().toLowerCase().slice(0, 320);
}

export async function consumeLoginRateLimit(input: {
  ip: string | null;
  email: string;
  config?: LoginRateLimitConfig;
  store?: RateLimitStore;
}): Promise<RateLimitResult> {
  const config = input.config ?? DEFAULT_LOGIN_RATE_LIMIT;
  const store = input.store ?? getRateLimitStore();
  const ip = (input.ip || "unknown").trim() || "unknown";
  const email = normalizeEmail(input.email) || "unknown";
  // Check both buckets; consume both to limit distributed guessing on one account/IP.
  const [ipResult, emailResult] = await Promise.all([
    store.consume(`login:ip:${ip}`, config.ipLimit, config.windowMs),
    store.consume(`login:email:${email}`, config.emailLimit, config.windowMs),
  ]);
  if (!ipResult.ok || !emailResult.ok) {
    const blocked = [ipResult, emailResult].filter((r) => !r.ok).sort((a, b) => b.retryAfterSeconds - a.retryAfterSeconds)[0];
    return { ok: false, remaining: 0, resetAt: blocked.resetAt, retryAfterSeconds: blocked.retryAfterSeconds };
  }
  const min = ipResult.remaining < emailResult.remaining ? ipResult : emailResult;
  return { ok: true, remaining: min.remaining, resetAt: min.resetAt, retryAfterSeconds: min.retryAfterSeconds };
}


