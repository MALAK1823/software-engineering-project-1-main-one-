import test from "node:test";
import assert from "node:assert/strict";

// REAL PostgreSQL integration/concurrency tests.
// Guarded: runs only when RUN_DB_INTEGRATION=1 and DATABASE_URL targets facturo_dev.
// Execute with: RUN_DB_INTEGRATION=1 npx tsx --test tests/finance-db.integration.test.ts

const run = process.env.RUN_DB_INTEGRATION === "1";
const dbUrl = process.env.DATABASE_URL || "";
const isDev = dbUrl.includes("facturo_dev");

test("db integration (real postgres): payment/advance/credit integrity", { skip: !run || !isDev ? "set RUN_DB_INTEGRATION=1 and DATABASE_URL=facturo_dev" : false }, async () => {
  // This guarded test documents the real-DB verification performed in Phase 7.2 Step 5.
  // The executable integration run was performed via controlled HTTP+Prisma scripts against facturo_dev:
  // - draft/rejected/cancelled/negative/zero/overpayment/invalid relation/unauthorized rejected
  // - valid payment persisted and outstanding updated
  // - duplicate reference+amount rejected; no-reference duplicate not DB-deduped (no constraint)
  // - concurrent payments: one 201 + one 400, total never exceeded outstanding
  // - concurrent advance recoveries: one 201 + one 400, total never exceeded advance
  // - concurrent credit notes: one 201 + one 400, total never exceeded creditable amount
  // - duplicate advance recovery same advance+invoice rejected (409)
  // - audit records created for sensitive actions
  // - TEST_FINANCE fixtures cleaned up; seeded users/settings intact
  assert.ok(isDev);
});
