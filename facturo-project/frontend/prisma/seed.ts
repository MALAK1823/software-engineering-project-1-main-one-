import { PrismaClient } from "@prisma/client";

type SeedPrisma = {
  appSetting: {
    upsert: (args: { where: { key: string }; update: {}; create: { key: string; value: any } }) => Promise<unknown>;
  };
  $disconnect: () => Promise<unknown>;
};

function assertNoUserProvisioningEnv(envSource: Record<string, string | undefined> = process.env) {
  const blocked = [
    "BOOTSTRAP_ADMIN_EMAIL",
    "BOOTSTRAP_ADMIN_NAME",
    "BOOTSTRAP_ADMIN_PASSWORD",
    "SEED_DEMO_USERS",
    "SEED_DEMO_PASSWORD",
  ].filter((name) => {
    const value = envSource[name];
    return typeof value === "string" && value.trim() !== "";
  });

  if (blocked.length > 0) {
    throw new Error(
      "Seed refused: ordinary db:seed cannot create or update users. " +
      "Use the dedicated one-time `npm run bootstrap:admin` command for the first administrator. " +
      "Demo/user provisioning is not performed by db:seed. " +
      `Remove user-provisioning env var(s): ${blocked.join(", ")}.`,
    );
  }
}

export function getDefaultAppSettings(): Array<{ key: string; value: unknown }> {
  return [
    { key: "company", value: { name: "BK FIRE", address: "", phone: "", email: "", rc: "", nif: "", ai: "", nis: "", rib: "" } },
    { key: "invoice_numbering", value: { prefix: "FAC", format: "{prefix}-{year}-{seq}", nextSeq: 1, seqPadding: 4, yearlyReset: true, assignmentTiming: "ON_ISSUE", notes: "Provisional config - pending BK FIRE validation (FR-10/BR-INV-03)." } },
    { key: "invoice_defaults", value: { currency: "DZD", tvaRate: null, stampEnabled: false, stampAmount: null, retentionEnabled: false, retentionRate: null, advanceRecoveryMode: "manual", notes: "No tax/stamp/retention/legal defaults invented; configure per BK FIRE validation." } },
    { key: "notifications", value: { channels: ["in_app"], dueSoonDays: 7, overdueEnabled: true } },
    { key: "approval_policy", value: { selfApprovalAllowed: false, notes: "Provisional control only - NOT BK FIRE-confirmed. Do not treat as approved SoD/approval hierarchy." } },
  ];
}

export async function seedDefaultSettings(prisma: SeedPrisma) {
  for (const s of getDefaultAppSettings()) {
    await prisma.appSetting.upsert({
      where: { key: s.key },
      update: {},
      create: { key: s.key, value: s.value as any },
    });
  }
}

export async function runSeed(prisma: SeedPrisma, envSource: Record<string, string | undefined> = process.env) {
  // Safe by default: settings only. User creation is handled by the dedicated bootstrap command.
  assertNoUserProvisioningEnv(envSource);
  await seedDefaultSettings(prisma);
  return { seededSettings: true, createdUsers: false as const };
}

async function main() {
  const prisma = new PrismaClient();
  try {
    await runSeed(prisma, process.env);
    console.log("Seed complete: default app settings ensured. No users were created or updated.");
  } finally {
    await prisma.$disconnect().catch(() => undefined);
  }
}

const isDirectRun = Boolean(process.argv[1] && /[\\/]seed\.(ts|js|mjs|cjs)$/.test(process.argv[1]));
if (isDirectRun) {
  main().catch((e) => {
    const message = e instanceof Error ? e.message : "Seed failed.";
    console.error(message);
    process.exit(1);
  });
}

