import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

function read(p: string) { return fs.readFileSync(p, "utf8"); }

test("dashboard uses backend APIs and no demo store db", () => {
  const s = read("src/app/(app)/dashboard/page.tsx");
  assert.match(s, /api\/reports\/summary/);
  assert.match(s, /api\/invoices/);
  assert.doesNotMatch(s, /useDemo\(\)\s*;\s*const \{ db/);
  assert.doesNotMatch(s, /facturo_frontend_demo_v1/);
});

test("reports page has filters and no fake advance recovery value", () => {
  const s = read("src/app/(app)/reports/page.tsx");
  assert.match(s, /Appliquer/);
  assert.match(s, /Réinitialiser/);
  assert.match(s, /Ancienneté des impayés/);
  assert.match(s, /Échéances dépassées/);
  assert.match(s, /Avances récupérées/);
  assert.match(s, /Indisponible/);
  assert.doesNotMatch(s, /localStorage/);
});

test("settings page preserves bkfireValidated and does not enable issuance", () => {
  const s = read("src/app/(app)/settings/page.tsx");
  assert.match(s, /bkfireValidated/);
  assert.match(s, /original\.invoice_numbering\.bkfireValidated === true/);
  assert.doesNotMatch(s, /bkfireValidated\s*:\s*true/);
  assert.match(s, /L&apos;émission de facture reste bloquée/);
});

test("settings page merges existing settings objects", () => {
  const s = read("src/app/(app)/settings/page.tsx");
  assert.match(s, /\.\.\.\(original\.company \|\| \{\}\)/);
  assert.match(s, /\.\.\.\(original\.invoice_numbering \|\| \{\}\)/);
  assert.match(s, /\.\.\.\(original\.invoice_defaults \|\| \{\}\)/);
});
