import { PrismaClient, RoleKey } from "@prisma/client";
import { hash } from "@node-rs/argon2";

const prisma = new PrismaClient();

async function main() {
  const email = (process.env.BOOTSTRAP_ADMIN_EMAIL || "admin@bkfire.dz").toLowerCase();
  const password = process.env.BOOTSTRAP_ADMIN_PASSWORD || "ChangeMe123!";
  const name = process.env.BOOTSTRAP_ADMIN_NAME || "Administrateur BK FIRE";

  const passwordHash = await hash(password, { memoryCost: 19456, timeCost: 2, parallelism: 1 });

  const admin = await prisma.user.upsert({
    where: { email },
    update: { name },
    create: {
      email,
      name,
      role: RoleKey.adm,
      status: "active",
      passwordHash,
    },
  });

  // Default demo users (development only) - passwords must be changed.
  const demoUsers: Array<{ email: string; name: string; role: RoleKey; phone?: string }> = [
    { email: "responsable@bkfire.dz", name: "Karim Benali", role: RoleKey.resp, phone: "0555 10 20 30" },
    { email: "preparateur@bkfire.dz", name: "Samir Hadj", role: RoleKey.prep, phone: "0555 11 22 33" },
    { email: "validateur@bkfire.dz", name: "Nadia Kaci", role: RoleKey.val, phone: "0555 44 55 66" },
    { email: "chantier@bkfire.dz", name: "Omar Mansour", role: RoleKey.chan, phone: "0555 77 88 99" },
  ];

  for (const u of demoUsers) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: { name: u.name, role: u.role, phone: u.phone },
      create: {
        email: u.email,
        name: u.name,
        role: u.role,
        phone: u.phone,
        status: "active",
        passwordHash,
      },
    });
  }

  // Default app settings (configurable; no invented legal/business values)
  const defaults: Array<{ key: string; value: unknown }> = [
    { key: "company", value: { name: "BK FIRE", address: "", phone: "", email: "", rc: "", nif: "", ai: "", nis: "", rib: "" } },
    { key: "invoice_numbering", value: { prefix: "FAC", format: "{prefix}-{year}-{seq}", nextSeq: 1, seqPadding: 4, yearlyReset: true, assignmentTiming: "ON_ISSUE", notes: "Provisional config — pending BK FIRE validation (FR-10/BR-INV-03)." } },
    { key: "invoice_defaults", value: { currency: "DZD", tvaRate: null, stampEnabled: false, stampAmount: null, retentionEnabled: false, retentionRate: null, advanceRecoveryMode: "manual", notes: "No tax/stamp/retention/legal defaults invented; configure per BK FIRE validation." } },
    { key: "notifications", value: { channels: ["in_app"], dueSoonDays: 7, overdueEnabled: true } },
    { key: "approval_policy", value: { selfApprovalAllowed: false, notes: "Provisional control only — NOT BK FIRE-confirmed. Do not treat as approved SoD/approval hierarchy." } },
  ];

  for (const s of defaults) {
    await prisma.appSetting.upsert({
      where: { key: s.key },
      update: {},
      create: { key: s.key, value: s.value as any },
    });
  }

  console.log("Seed complete. Admin:", admin.email);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
}).finally(async () => {
  await prisma.$disconnect();
});
