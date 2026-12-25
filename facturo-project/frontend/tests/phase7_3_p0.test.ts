import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

function read(p: string) { return fs.readFileSync(p, "utf8"); }

test("nav labels are valid French (no mojibake)", () => {
  const s = read("src/components/layout/nav.ts");
  assert.match(s, /Param[eèéê]tres/);
  assert.match(s, /R[eèéê]glements/);
  assert.match(s, /Rejet[eèéê]es/);
  assert.match(s, /R[oô]les/);
  assert.match(s, /Activit[eèéê]/);
  assert.match(s, /D[eèéê]tails/);
  assert.doesNotMatch(s, /Param������tres|R������glements|Rejet��es|R������les|Activit��|D��tails|R��gl������/);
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

test("login demo selector is gated to development only and does not expose demo password", () => {
  const s = read("src/app/login/page.tsx");
  assert.match(s, /process\.env\.NODE_ENV\s*===\s*["']development["']/);
  assert.match(s, /SHOW_DEMO_SELECTOR/);
  assert.match(s, /\{SHOW_DEMO_SELECTOR\s*\?/);
  assert.doesNotMatch(s, /NEXT_PUBLIC_DEMO_PASSWORD/);
  assert.doesNotMatch(s, /DEMO_AUTOFILL_PASSWORD/);
  assert.doesNotMatch(s, /mot de passe configur[ée]+ au seed|seed password|NEXT_PUBLIC_DEMO_PASSWORD/);
});

test("landing page labels illustrative content clearly", () => {
  const s = read("src/app/page.tsx");
  assert.match(s, /Donn[ée]es d&apos;exemple|Donn[ée]es d'exemple/);
  assert.match(s, /Aper[çc]u illustratif/);
  assert.match(s, /illustration|illustratif/i);
  assert.match(s, /ne repr[ée]sentent pas des donn[ée]es r[ée]elles|donn[ée]es r[ée]elles/);
});

test("forgot password is not a fake send simulation", () => {
  const s = read("src/app/forgot-password/page.tsx");
  assert.doesNotMatch(s, /simulation/i);
  assert.doesNotMatch(s, /Lien envoy/);
  assert.match(s, /n&apos;est pas encore disponible|pas encore disponible/);
});



