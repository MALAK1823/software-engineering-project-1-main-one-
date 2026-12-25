import { PrismaClient } from "@prisma/client";
import { hash } from "@node-rs/argon2";
import { requireBootstrapDbEnv, runBootstrapAdmin } from "../src/lib/server/bootstrap-admin-runner";
import { readBootstrapAdminInput } from "../src/lib/server/bootstrap-admin";

async function main() {
  // Fail fast on missing/invalid env before Prisma client initialization.
  requireBootstrapDbEnv(process.env);
  readBootstrapAdminInput(process.env);

  const prisma = new PrismaClient();
  try {
    await runBootstrapAdmin({
      prisma: prisma as any,
      hashPassword: (password) =>
        hash(password, { memoryCost: 19456, timeCost: 2, parallelism: 1 }),
      env: process.env,
      log: (message) => console.log(message),
    });
  } finally {
    await prisma.$disconnect().catch(() => undefined);
  }
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : "Administrator bootstrap failed.";
  console.error(message);
  process.exit(1);
});
