import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve("src");

test("profile does not fake password change success and shows unavailable state", () => {
  const s = fs.readFileSync(path.join(root, "app/(app)/profile/page.tsx"), "utf8");
  assert.doesNotMatch(s, /simulation/i);
  assert.doesNotMatch(s, /Mot de passe modifi/i);
  assert.match(s, /modification autonome du mot de passe n&apos;est pas disponible/i);
  assert.match(s, /Contactez un administrateur BK FIRE/i);
  assert.match(s, /logout\(\)/);
});

test("roles page is provisional and derived from enforced RBAC mapping", () => {
  const s = fs.readFileSync(path.join(root, "app/(app)/roles/page.tsx"), "utf8");
  assert.match(s, /ROLE_PERMISSIONS/);
  assert.match(s, /rbac-rules/);
  assert.match(s, /provisoire/i);
  assert.match(s, /non contractuelle/i);
  assert.match(s, /mapping RBAC réellement appliqué/i);
  assert.doesNotMatch(s, /BK FIRE-approved|approuvée par BK FIRE/i);
});
