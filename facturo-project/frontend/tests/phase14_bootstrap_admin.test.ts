import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

function read(p: string) { return fs.readFileSync(p, "utf8"); }

const DEV_POOLER = "postgresql://user:pass@ep-plain-fog-bhgk6zqo-pooler.c-10.eu-central-1.aws.neon.tech/neondb?sslmode=require";
const DEV_DIRECT = "postgresql://user:pass@ep-plain-fog-bhgk6zqo.c-10.eu-central-1.aws.neon.tech/neondb?sslmode=require";

function baseEnv(overrides: Record<string, string | undefined> = {}) {
  return {
    DATABASE_URL: DEV_POOLER,
    DIRECT_URL: DEV_DIRECT,
    BOOTSTRAP_ADMIN_EMAIL: "admin@example.com",
    BOOTSTRAP_ADMIN_NAME: "BK FIRE Admin",
    BOOTSTRAP_ADMIN_PASSWORD: "StrongPassword123!",
    ...overrides,
  } as Record<string, string | undefined>;
}

function createMockPrisma(opts?: { existingUsers?: number; delayMs?: number }) {
  const state = {
    users: [] as Array<{ email: string; name: string; role: string; status: string; passwordHash: string }>,
    existingUsers: opts?.existingUsers ?? 0,
    lockHeld: false,
    advisoryLockCalls: 0,
    txCount: 0,
    executeRawCalls: [] as Array<{ sql: string; values: unknown[] }>,
    ops: [] as string[],
  };
  const prisma = {
    async $transaction<T>(fn: (tx: any) => Promise<T>): Promise<T> {
      state.txCount++;
      state.ops.push("tx:start");
      // Simulate PostgreSQL advisory xact lock serialization.
      while (state.lockHeld) {
        await new Promise((r) => setTimeout(r, 1));
      }
      state.lockHeld = true;
      try {
        const tx = {
          async $executeRaw(query: TemplateStringsArray, ...values: unknown[]) {
            state.advisoryLockCalls++;
            const sql = Array.isArray(query) ? query.join("?") : String(query);
            state.executeRawCalls.push({ sql, values });
            state.ops.push("lock");
            return 1;
          },
          user: {
            async count() {
              state.ops.push("count");
              return state.existingUsers + state.users.length;
            },
            async create(args: any) {
              state.ops.push("create");
              if (opts?.delayMs) await new Promise((r) => setTimeout(r, opts.delayMs));
              state.users.push(args.data);
              return { id: `u${state.users.length}` };
            },
          },
        };
        const result = await fn(tx);
        state.ops.push("tx:commit");
        return result;
      } catch (e) {
        state.ops.push("tx:rollback");
        throw e;
      } finally {
        state.lockHeld = false;
      }
    },
  };
  return { prisma, state };
}

test("bootstrap rejects missing required bootstrap environment variables", async () => {
  const { readBootstrapAdminInput } = await import("../src/lib/server/bootstrap-admin");
  assert.throws(
    () => readBootstrapAdminInput({ BOOTSTRAP_ADMIN_EMAIL: "a@b.com" }),
    /Missing required bootstrap environment variable\(s\): BOOTSTRAP_ADMIN_NAME, BOOTSTRAP_ADMIN_PASSWORD/,
  );
});

test("bootstrap rejects missing DATABASE_URL", async () => {
  const { runBootstrapAdmin } = await import("../src/lib/server/bootstrap-admin-runner");
  const { prisma } = createMockPrisma();
  await assert.rejects(
    () => runBootstrapAdmin({ prisma: prisma as any, env: baseEnv({ DATABASE_URL: undefined }), hashPassword: async () => "hashed", log: () => {} }),
    /Missing required environment variable\(s\): DATABASE_URL/,
  );
});

test("bootstrap rejects missing DIRECT_URL", async () => {
  const { runBootstrapAdmin } = await import("../src/lib/server/bootstrap-admin-runner");
  const { prisma } = createMockPrisma();
  await assert.rejects(
    () => runBootstrapAdmin({ prisma: prisma as any, env: baseEnv({ DIRECT_URL: "" }), hashPassword: async () => "hashed", log: () => {} }),
    /Missing required environment variable\(s\): DIRECT_URL/,
  );
});

test("bootstrap rejects when both DATABASE_URL and DIRECT_URL are missing", async () => {
  const { runBootstrapAdmin } = await import("../src/lib/server/bootstrap-admin-runner");
  const { prisma } = createMockPrisma();
  await assert.rejects(
    () => runBootstrapAdmin({ prisma: prisma as any, env: baseEnv({ DATABASE_URL: undefined, DIRECT_URL: undefined }), hashPassword: async () => "hashed", log: () => {} }),
    /DATABASE_URL, DIRECT_URL/,
  );
});

test("bootstrap rejects invalid email and weak password without echoing secrets", async () => {
  const { readBootstrapAdminInput } = await import("../src/lib/server/bootstrap-admin");
  const badPassword = "SuperSecret!123";
  try {
    readBootstrapAdminInput(baseEnv({ BOOTSTRAP_ADMIN_EMAIL: "not-an-email", BOOTSTRAP_ADMIN_PASSWORD: badPassword }));
    assert.fail("expected validation error");
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    assert.match(msg, /Invalid bootstrap admin input/);
    assert.doesNotMatch(msg, /SuperSecret!123/);
    assert.match(msg, /BOOTSTRAP_ADMIN_EMAIL/);
  }

  try {
    readBootstrapAdminInput(baseEnv({ BOOTSTRAP_ADMIN_PASSWORD: "short" }));
    assert.fail("expected validation error");
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    assert.match(msg, /BOOTSTRAP_ADMIN_PASSWORD must be at least 12 characters/);
    assert.doesNotMatch(msg, /short/);
  }
});

test("bootstrap password length boundary: 11 rejected, 12 accepted", async () => {
  const { readBootstrapAdminInput, ADMIN_PASSWORD_MIN_LENGTH } = await import("../src/lib/server/bootstrap-admin");
  assert.equal(ADMIN_PASSWORD_MIN_LENGTH, 12);
  assert.throws(() => readBootstrapAdminInput(baseEnv({ BOOTSTRAP_ADMIN_PASSWORD: "12345678901" })), /at least 12 characters/);
  const ok = readBootstrapAdminInput(baseEnv({ BOOTSTRAP_ADMIN_PASSWORD: "123456789012" }));
  assert.equal(ok.password, "123456789012");
});

test("bootstrap refuses when any user already exists (empty DB requirement)", async () => {
  const { runBootstrapAdmin } = await import("../src/lib/server/bootstrap-admin-runner");
  const { prisma, state } = createMockPrisma({ existingUsers: 1 });
  const logs: string[] = [];
  await assert.rejects(
    () => runBootstrapAdmin({
      prisma: prisma as any,
      env: baseEnv(),
      hashPassword: async () => "hashed",
      log: (m) => logs.push(m),
    }),
    /Bootstrap refused: at least one user already exists/,
  );
  assert.equal(state.users.length, 0);
  assert.deepEqual(logs, []);
});

test("bootstrap creates exactly one active admin with hashed password and no demo users", async () => {
  const { runBootstrapAdmin } = await import("../src/lib/server/bootstrap-admin-runner");
  const { prisma, state } = createMockPrisma();
  const logs: string[] = [];
  const env = baseEnv();
  await runBootstrapAdmin({
    prisma: prisma as any,
    env,
    hashPassword: async (pw) => `argon2id$mock$${pw.length}`,
    log: (m) => logs.push(m),
  });

  assert.equal(state.users.length, 1);
  assert.deepEqual(state.users[0], {
    email: "admin@example.com",
    name: "BK FIRE Admin",
    role: "adm",
    status: "active",
    passwordHash: "argon2id$mock$18",
  });
  assert.notEqual(state.users[0].passwordHash, env.BOOTSTRAP_ADMIN_PASSWORD);
  assert.equal(state.advisoryLockCalls, 1);
  assert.deepEqual(logs, ["Administrator bootstrap complete. No demo users were created."]);
});

test("bootstrap uses int4 advisory lock and executes lock before count/create in one transaction", async () => {
  const { runBootstrapAdmin } = await import("../src/lib/server/bootstrap-admin-runner");
  const { prisma, state } = createMockPrisma();
  await runBootstrapAdmin({
    prisma: prisma as any,
    env: baseEnv(),
    hashPassword: async () => "hashed",
    log: () => {},
  });

  assert.equal(state.txCount, 1);
  assert.equal(state.executeRawCalls.length, 1);
  const lockCall = state.executeRawCalls[0];
  assert.match(lockCall.sql, /pg_advisory_xact_lock\(/);
  assert.match(lockCall.sql, /::int4/);
  assert.doesNotMatch(lockCall.sql, /::bigint/);
  // Both key params passed in order.
  assert.deepEqual(lockCall.values, [704321, 19001]);
  // Lock must happen before count and create, all within same transaction.
  assert.deepEqual(state.ops, ["tx:start", "lock", "count", "create", "tx:commit"]);
});

test("concurrent bootstrap attempts cannot create multiple administrators", async () => {
  const { runBootstrapAdmin } = await import("../src/lib/server/bootstrap-admin-runner");
  const { prisma, state } = createMockPrisma({ delayMs: 10 });
  const logs: string[] = [];
  const errors: string[] = [];
  const deps = {
    prisma: prisma as any,
    env: baseEnv(),
    hashPassword: async () => "hashed",
    log: (m: string) => logs.push(m),
  };
  await Promise.all([
    runBootstrapAdmin(deps).catch((e) => errors.push(e instanceof Error ? e.message : String(e))),
    runBootstrapAdmin(deps).catch((e) => errors.push(e instanceof Error ? e.message : String(e))),
  ]);
  assert.equal(state.users.length, 1);
  assert.equal(errors.length, 1);
  assert.match(errors[0], /Bootstrap refused: at least one user already exists/);
});

test("bootstrap logs contain no credentials, hashes, tokens, or DB URL", async () => {
  const { runBootstrapAdmin } = await import("../src/lib/server/bootstrap-admin-runner");
  const { prisma } = createMockPrisma();
  const logs: string[] = [];
  const env = baseEnv({ BOOTSTRAP_ADMIN_PASSWORD: "TopSecretPassword!456" });
  await runBootstrapAdmin({
    prisma: prisma as any,
    env,
    hashPassword: async () => "argon2id$hashed$secret-looking",
    log: (m) => logs.push(m),
  });
  const combined = logs.join("\n");
  assert.doesNotMatch(combined, /TopSecretPassword/);
  assert.doesNotMatch(combined, /argon2id\$hashed/);
  assert.doesNotMatch(combined, /postgresql:\/\//);
  assert.doesNotMatch(combined, /token/i);
});

test("ordinary seed refuses user provisioning env and does not create users", async () => {
  const { runSeed } = await import("../prisma/seed");
  const calls: string[] = [];
  const prisma = {
    appSetting: { upsert: async () => { calls.push("upsert"); return {}; } },
    $disconnect: async () => {},
  };
  await assert.rejects(
    () => runSeed(prisma as any, { BOOTSTRAP_ADMIN_EMAIL: "a@b.com" }),
    /Seed refused: ordinary db:seed cannot create or update users/,
  );
  await assert.rejects(
    () => runSeed(prisma as any, { SEED_DEMO_USERS: "true" }),
    /Seed refused: ordinary db:seed cannot create or update users/,
  );
  assert.deepEqual(calls, []);
});

test("ordinary seed settings-only path seeds settings and creates no users", async () => {
  const { runSeed } = await import("../prisma/seed");
  const calls: any[] = [];
  const prisma = {
    user: { upsert: async () => { calls.push({ type: "user" }); } },
    appSetting: { upsert: async (args: any) => { calls.push({ type: "appSetting", key: args.where.key }); return {}; } },
    $disconnect: async () => {},
  };
  const result = await runSeed(prisma as any, {});
  assert.deepEqual(result, { seededSettings: true, createdUsers: false });
  assert.equal(calls.filter((c) => c.type === "user").length, 0);
  assert.equal(calls.filter((c) => c.type === "appSetting").length, 5);
});

test("seed and bootstrap scripts contain no hardcoded fallback credentials and no public endpoint", () => {
  const seed = read("prisma/seed.ts");
  const script = read("scripts/bootstrap-admin.ts");
  const runner = read("src/lib/server/bootstrap-admin-runner.ts");
  const target = read("src/lib/server/bootstrap-admin-target.ts");
  assert.doesNotMatch(seed, /ChangeMe123!/);
  assert.doesNotMatch(seed, /admin@bkfire\.dz/);
  assert.match(seed, /ordinary db:seed cannot create or update users/);
  assert.doesNotMatch(seed, /prisma\.user\./);
  assert.match(script, /runBootstrapAdmin/);
  assert.match(script, /requireBootstrapDbEnv/);
  assert.match(script, /readBootstrapAdminInput/);
  assert.doesNotMatch(script, /NextResponse|POST\(|GET\(/);
  assert.match(runner, /pg_advisory_xact_lock/);
  assert.match(runner, /assertNoExistingUsers/);
  assert.match(runner, /validateBootstrapTargetEnv/);
  assert.match(target, /DIRECT_URL/);
  assert.match(target, /ep-plain-fog-bhgk6zqo-pooler/);
  assert.match(target, /br-old-dust-bhxpwb5g/);
});




test("bootstrap target guard accepts correct development pooled and direct endpoints", async () => {
  const { validateBootstrapTargetEnv } = await import("../src/lib/server/bootstrap-admin-target");
  assert.doesNotThrow(() => validateBootstrapTargetEnv({
    DATABASE_URL: DEV_POOLER,
    DIRECT_URL: DEV_DIRECT,
  }));
});

test("bootstrap target guard rejects localhost targets", async () => {
  const { validateBootstrapTargetEnv } = await import("../src/lib/server/bootstrap-admin-target");
  assert.throws(() => validateBootstrapTargetEnv({
    DATABASE_URL: "postgresql://user:pass@localhost:5432/neondb?sslmode=require",
    DIRECT_URL: DEV_DIRECT,
  }), /local database host/);
});

test("bootstrap target guard rejects production endpoint", async () => {
  const { validateBootstrapTargetEnv } = await import("../src/lib/server/bootstrap-admin-target");
  assert.throws(() => validateBootstrapTargetEnv({
    DATABASE_URL: "postgresql://user:pass@ep-bitter-wind-bhxk9c2o-pooler.c-10.eu-central-1.aws.neon.tech/neondb?sslmode=require",
    DIRECT_URL: DEV_DIRECT,
  }), /not the allowed Neon development endpoint/);
});

test("bootstrap target guard rejects wrong project/endpoint host", async () => {
  const { validateBootstrapTargetEnv } = await import("../src/lib/server/bootstrap-admin-target");
  assert.throws(() => validateBootstrapTargetEnv({
    DATABASE_URL: DEV_POOLER,
    DIRECT_URL: "postgresql://user:pass@ep-other-branch.c-10.eu-central-1.aws.neon.tech/neondb?sslmode=require",
  }), /not the allowed Neon development endpoint/);
});

test("bootstrap target guard rejects wrong database name", async () => {
  const { validateBootstrapTargetEnv } = await import("../src/lib/server/bootstrap-admin-target");
  assert.throws(() => validateBootstrapTargetEnv({
    DATABASE_URL: "postgresql://user:pass@ep-plain-fog-bhgk6zqo-pooler.c-10.eu-central-1.aws.neon.tech/postgres?sslmode=require",
    DIRECT_URL: DEV_DIRECT,
  }), /approved development database name/);
});

test("bootstrap target guard rejects malformed URLs", async () => {
  const { validateBootstrapTargetEnv } = await import("../src/lib/server/bootstrap-admin-target");
  assert.throws(() => validateBootstrapTargetEnv({
    DATABASE_URL: "not-a-url",
    DIRECT_URL: DEV_DIRECT,
  }), /not a valid URL/);
});

test("bootstrap target guard rejects missing SSL configuration", async () => {
  const { validateBootstrapTargetEnv } = await import("../src/lib/server/bootstrap-admin-target");
  assert.throws(() => validateBootstrapTargetEnv({
    DATABASE_URL: "postgresql://user:pass@ep-plain-fog-bhgk6zqo-pooler.c-10.eu-central-1.aws.neon.tech/neondb",
    DIRECT_URL: DEV_DIRECT,
  }), /explicit SSL configuration/);
});

test("bootstrap does not touch Prisma when target validation fails", async () => {
  const { runBootstrapAdmin } = await import("../src/lib/server/bootstrap-admin-runner");
  const { prisma, state } = createMockPrisma();
  await assert.rejects(
    () => runBootstrapAdmin({
      prisma: prisma as any,
      env: baseEnv({ DATABASE_URL: "postgresql://user:pass@localhost:5432/neondb?sslmode=require" }),
      hashPassword: async () => "hashed",
      log: () => {},
    }),
    /local database host/,
  );
  assert.equal(state.txCount, 0);
  assert.equal(state.advisoryLockCalls, 0);
  assert.deepEqual(state.ops, []);
});

test("bootstrap target guard errors do not leak connection string secrets", async () => {
  const { validateBootstrapTargetEnv } = await import("../src/lib/server/bootstrap-admin-target");
  const secret = "super-secret-password";
  try {
    validateBootstrapTargetEnv({
      DATABASE_URL: `postgresql://admin:${secret}@localhost:5432/neondb?sslmode=require`,
      DIRECT_URL: DEV_DIRECT,
    });
    assert.fail("expected error");
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    assert.doesNotMatch(msg, /super-secret-password/);
    assert.doesNotMatch(msg, /admin:super-secret-password/);
  }
});


test("user creation API uses shared min-12 password policy (no min-8)", () => {
  const src = read("src/app/api/users/route.ts");
  assert.match(src, /ADMIN_PASSWORD_MIN_LENGTH/);
  assert.match(src, /password:\s*z\.string\(\)\.min\(ADMIN_PASSWORD_MIN_LENGTH\)/);
  assert.doesNotMatch(src, /password:\s*z\.string\(\)\.min\(8\)/);
});
