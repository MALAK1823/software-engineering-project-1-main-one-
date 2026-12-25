import {
  ADMIN_BOOTSTRAP_ADVISORY_LOCK_KEY_1,
  ADMIN_BOOTSTRAP_ADVISORY_LOCK_KEY_2,
  assertNoExistingUsers,
  readBootstrapAdminInput,
} from "./bootstrap-admin";
import { validateBootstrapTargetEnv } from "./bootstrap-admin-target";

export type BootstrapTx = {
  $executeRaw: (query: TemplateStringsArray, ...values: unknown[]) => Promise<unknown>;
  user: {
    count: () => Promise<number>;
    create: (args: {
      data: { email: string; name: string; role: "adm"; status: "active"; passwordHash: string };
      select: { id: true };
    }) => Promise<{ id: string }>;
  };
};

export type BootstrapPrisma = {
  $transaction: <T>(fn: (tx: BootstrapTx) => Promise<T>) => Promise<T>;
};

export type BootstrapDeps = {
  prisma: BootstrapPrisma;
  hashPassword: (password: string) => Promise<string>;
  log?: (message: string) => void;
  env?: Record<string, string | undefined>;
};

export function requireBootstrapDbEnv(env: Record<string, string | undefined>): void {
  // Fail-closed: explicit Neon development target allowlist (no localhost/prod/unknown).
  validateBootstrapTargetEnv(env);
}

export async function runBootstrapAdmin(deps: BootstrapDeps): Promise<{ created: true }> {
  const env = deps.env ?? process.env;
  requireBootstrapDbEnv(env);

  const input = readBootstrapAdminInput(env);
  const passwordHash = await deps.hashPassword(input.password);

  await deps.prisma.$transaction(async (tx) => {
    // Cast to int4 to match PostgreSQL pg_advisory_xact_lock(integer, integer) overload.
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(${ADMIN_BOOTSTRAP_ADVISORY_LOCK_KEY_1}::int4, ${ADMIN_BOOTSTRAP_ADVISORY_LOCK_KEY_2}::int4)`;
    const userCount = await tx.user.count();
    assertNoExistingUsers(userCount);
    await tx.user.create({
      data: {
        email: input.email,
        name: input.name,
        role: "adm",
        status: "active",
        passwordHash,
      },
      select: { id: true },
    });
  });

  (deps.log ?? console.log)("Administrator bootstrap complete. No demo users were created.");
  return { created: true };
}
