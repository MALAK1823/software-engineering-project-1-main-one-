import test from "node:test";
import assert from "node:assert/strict";
import { clientSchema, projectSchema, workStatementSchema } from "../src/lib/server/validators";
import { hasPermission } from "../src/lib/rbac-rules";

test("clientSchema accepts valid client", () => {
  const r = clientSchema.safeParse({ name: "SARL Test", city: "Alger", email: "a@b.dz" });
  assert.equal(r.success, true);
});

test("clientSchema rejects missing name", () => {
  const r = clientSchema.safeParse({ name: "", city: "Alger" });
  assert.equal(r.success, false);
});

test("projectSchema accepts valid project and coerces amount", () => {
  const r = projectSchema.safeParse({ clientId: "c1", name: "Projet A", amountHt: "1000" });
  assert.equal(r.success, true);
  if (r.success) assert.equal(r.data.amountHt, 1000);
});

test("projectSchema rejects non-positive amount", () => {
  const r = projectSchema.safeParse({ clientId: "c1", name: "Projet A", amountHt: 0 });
  assert.equal(r.success, false);
});

test("projectSchema rejects missing client relation", () => {
  const r = projectSchema.safeParse({ name: "Projet A", amountHt: 1000 });
  assert.equal(r.success, false);
});

test("workStatementSchema accepts valid work statement", () => {
  const r = workStatementSchema.safeParse({ projectId: "p1", label: "Situation 1", progressPct: 25, amountHt: 5000 });
  assert.equal(r.success, true);
});

test("workStatementSchema rejects invalid progress", () => {
  const r = workStatementSchema.safeParse({ projectId: "p1", label: "Situation 1", progressPct: 120 });
  assert.equal(r.success, false);
});

test("RBAC: prep can create clients/projects but cannot validate invoices", () => {
  assert.equal(hasPermission("prep", "clients:write"), true);
  assert.equal(hasPermission("prep", "projects:write"), true);
  assert.equal(hasPermission("prep", "progress:write"), true);
  assert.equal(hasPermission("prep", "invoices:validate"), false);
});

test("RBAC: val can validate but cannot create clients/projects", () => {
  assert.equal(hasPermission("val", "invoices:validate"), true);
  assert.equal(hasPermission("val", "clients:write"), false);
  assert.equal(hasPermission("val", "projects:write"), false);
});

test("RBAC: resp is read-oriented for finance; chan has progress write only", () => {
  assert.equal(hasPermission("resp", "reports:read"), true);
  assert.equal(hasPermission("resp", "projects:write"), false);
  assert.equal(hasPermission("chan", "progress:write"), true);
  assert.equal(hasPermission("chan", "clients:write"), false);
});
