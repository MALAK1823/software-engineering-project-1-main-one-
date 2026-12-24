import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

function read(p: string) { return fs.readFileSync(p, "utf8"); }

test("nav labels are valid French (no mojibake)", () => {
  const s = read("src/components/layout/nav.ts");
  assert.match(s, /Paramètres/);
  assert.match(s, /Règlements/);
  assert.match(s, /Rejetées/);
  assert.match(s, /Rôles/);
  assert.match(s, /Activité/);
  assert.match(s, /Détails/);
  assert.doesNotMatch(s, /Param��tres|R��glements|RejetǸes|R��les|ActivitǸ|DǸtails|RǸgl��/);
});

test("finance page uses DB-backed API and no demo store/localStorage numbers", () => {
  const s = read("src/app/(app)/finance/page.tsx");
  assert.match(s, /apiFetch/);
  assert.match(s, /\/api\/reports\/summary/);
  assert.doesNotMatch(s, /useDemo/);
  assert.doesNotMatch(s, /localStorage/);
  assert.doesNotMatch(s, /facturo_frontend_demo_v1/);
  // no hardcoded demo totals
  assert.doesNotMatch(s, /11,19|3 069 000|FAC-2026-011/);
});

test("store does not hydrate/persist demo business data from localStorage", () => {
  const s = read("src/lib/store.tsx");
  assert.doesNotMatch(s, /localStorage\.getItem\(DB_KEY\)/);
  assert.doesNotMatch(s, /localStorage\.setItem\(DB_KEY/);
  assert.match(s, /never hydrate business records from localStorage demo fallback|P0 safety/);
});

test("login demo selector is gated to development only", () => {
  const s = read("src/app/login/page.tsx");
  assert.match(s, /process\.env\.NODE_ENV\s*===\s*["']development["']/);
  assert.match(s, /SHOW_DEMO_SELECTOR/);
  assert.match(s, /\{SHOW_DEMO_SELECTOR\s*\?/);
  assert.match(s, /DEMO_AUTOFILL_PASSWORD/);
  assert.doesNotMatch(s, /mot de passe configuré au seed/); // no seed password hint
});

test("landing page labels illustrative content clearly", () => {
  const s = read("src/app/page.tsx");
  assert.match(s, /Données d&apos;exemple|Données d'exemple/);
  assert.match(s, /Aperçu illustratif/);
  assert.match(s, /illustration|illustratif/i);
  assert.match(s, /ne représentent pas des données réelles|données réelles/);
});

test("forgot password is not a fake send simulation", () => {
  const s = read("src/app/forgot-password/page.tsx");
  assert.doesNotMatch(s, /simulation/i);
  assert.doesNotMatch(s, /Lien envoy/);
  assert.match(s, /n&apos;est pas encore disponible|pas encore disponible/);
});
