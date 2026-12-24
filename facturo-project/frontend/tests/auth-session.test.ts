import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";

// Simulated/unit tests for session token logic (no DB).
function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}
function generateSessionToken() {
  return crypto.randomBytes(32).toString("base64url");
}

test("session token: generated token is long and random", () => {
  const a = generateSessionToken();
  const b = generateSessionToken();
  assert.ok(a.length >= 40);
  assert.notEqual(a, b);
});

test("session token: hash is deterministic and not plaintext", () => {
  const t = generateSessionToken();
  const h1 = hashToken(t);
  const h2 = hashToken(t);
  assert.equal(h1, h2);
  assert.notEqual(h1, t);
  assert.equal(h1.length, 64); // sha256 hex
});

test("session token: different tokens produce different hashes", () => {
  const a = generateSessionToken();
  const b = generateSessionToken();
  assert.notEqual(hashToken(a), hashToken(b));
});
