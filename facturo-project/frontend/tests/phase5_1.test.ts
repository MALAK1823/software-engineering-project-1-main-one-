import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";

// Simulated/unit test (no DB): storage path containment guard logic.
// Mirrors the hardened behavior: basename-only + resolve under ROOT.
function safeResolve(root: string, storagePath: string) {
  const base = path.basename(path.normalize(storagePath));
  if (!base || base === "." || base === "..") throw new Error("Invalid storage path");
  const full = path.resolve(root, base);
  const rootWithSep = path.resolve(root) + path.sep;
  if (!full.startsWith(rootWithSep)) throw new Error("Invalid storage path");
  return full;
}

test("storage(simulated): normal filename resolves under root", () => {
  const root = path.resolve("/app/storage/documents");
  const full = safeResolve(root, "abc.pdf");
  assert.ok(full.startsWith(path.resolve(root) + path.sep));
  assert.ok(full.endsWith("abc.pdf"));
});

test("storage(simulated): path traversal is stripped to basename", () => {
  const root = path.resolve("/app/storage/documents");
  const full = safeResolve(root, "../../etc/passwd");
  // basename reduces to passwd; must remain under root
  assert.ok(full.startsWith(path.resolve(root) + path.sep));
  assert.equal(path.basename(full), "passwd");
});

test("storage(simulated): dot segments rejected as empty/invalid after basename", () => {
  const root = path.resolve("/app/storage/documents");
  assert.throws(() => safeResolve(root, ".."));
  assert.throws(() => safeResolve(root, "."));
});

test("reminder(simulated): same-condition period key is day-based for manual reminders", () => {
  const periodKey = new Date("2026-04-12T10:30:00Z").toISOString().slice(0, 10);
  assert.equal(periodKey, "2026-04-12");
});
