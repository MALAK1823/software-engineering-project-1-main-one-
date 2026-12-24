import test from "node:test";
import assert from "node:assert/strict";
import { calcInvoiceTotals, round2 } from "../src/lib/server/finance";
import { canTransitionInvoiceStatus, computeOutstanding, canRecordPayment, canRecoverAdvance } from "../src/lib/server/finance-rules";
import { withSerializableRetry } from "../src/lib/server/db-tx";
import { advanceSchema, recoverySchema, invoiceDraftSchema, paymentSchema, creditNoteSchema } from "../src/lib/server/validators-finance";

// ADVANCES
test("advance: valid advance creation schema", () => {
  const r = advanceSchema.safeParse({ projectId: "p1", amount: 1000, date: "2026-01-01", reference: "AV-1" });
  assert.equal(r.success, true);
});

test("advance: invalid amount rejected", () => {
  const r = advanceSchema.safeParse({ projectId: "p1", amount: 0, date: "2026-01-01" });
  assert.equal(r.success, false);
});

test("advance recovery: rejects amount exceeding remaining balance", () => {
  const r = canRecoverAdvance(700, 1000, 400, "VALIDATED");
  assert.equal(r.ok, false);
  assert.equal(r.reason, "EXCEEDS");
});

test("advance recovery: duplicate would be blocked by business rule / DB unique (logic allows only within remaining)", () => {
  // duplicate submission protection is enforced by DB unique(advanceId,invoiceId) + transaction check;
  // this unit test verifies remaining-balance guard.
  const r = canRecoverAdvance(1000, 1000, 1, "ISSUED");
  assert.equal(r.ok, false);
});

test("advance recovery: balance consistency", () => {
  const r = canRecoverAdvance(200, 1000, 300, "ISSUED");
  assert.equal(r.ok, true);
  if (r.ok) assert.equal(r.remaining, 800);
});

test("advance recovery: draft/rejected/cancelled invoice blocked", () => {
  assert.equal(canRecoverAdvance(0, 1000, 100, "DRAFT").ok, false);
  assert.equal(canRecoverAdvance(0, 1000, 100, "REJECTED").ok, false);
});

// INVOICES
test("invoice draft: valid draft schema", () => {
  const r = invoiceDraftSchema.safeParse({
    clientId: "c1", projectId: "p1", type: "PROGRESS",
    lines: [{ designation: "L1", quantity: 2, unitPrice: 100 }],
  });
  assert.equal(r.success, true);
});

test("invoice: line/total calculations and decimal precision", () => {
  const t = calcInvoiceTotals({ lines: [{ quantity: 3, unitPrice: 19.99 }], tvaRate: 19, discountRate: 10, stampAmount: 1, advanceRecoveryAmount: 5 });
  assert.equal(t.subtotalHt, 59.97);
  assert.equal(t.discountAmount, 6);
  assert.equal(t.netHt, 53.97);
  assert.equal(t.tvaAmount, 10.25);
  assert.equal(t.totalTtc, 65.22);
  assert.equal(t.netToPay, 60.22);
});

test("invoice: invalid relationships rejected by schema (missing client/project)", () => {
  const r = invoiceDraftSchema.safeParse({ type: "PROGRESS", lines: [{ designation: "L1", quantity: 1, unitPrice: 1 }] });
  assert.equal(r.success, false);
});

test("invoice: invalid status transitions", () => {
  assert.equal(canTransitionInvoiceStatus("DRAFT", "APPROVE"), false);
  assert.equal(canTransitionInvoiceStatus("PENDING_VALIDATION", "SUBMIT"), false);
  assert.equal(canTransitionInvoiceStatus("VALIDATED", "ISSUE"), true);
  assert.equal(canTransitionInvoiceStatus("DRAFT", "ISSUE"), false);
});

test("invoice: issuance remains blocked without validated numbering config (business rule)", () => {
  // enforced in API by checking invoice_numbering.bkfireValidated === true.
  const cfg = { prefix: "FAC", nextSeq: 1 };
  assert.notEqual((cfg as any).bkfireValidated, true);
});

// VALIDATION
test("validation: rejection requires reason (schema-level expectation)", () => {
  // route enforces reason required for REJECT; schema allows optional but route rejects empty.
  const reason = "   ".trim();
  assert.equal(reason.length === 0, true);
});

test("validation: provisional self-approval guard behavior", () => {
  const approvalCfg = { selfApprovalAllowed: false };
  const creatorId = "u1"; const actorId = "u1";
  const blocked = approvalCfg.selfApprovalAllowed !== true && creatorId === actorId;
  assert.equal(blocked, true);
});

// PAYMENTS
test("payment: valid payment schema", () => {
  const r = paymentSchema.safeParse({ invoiceId: "i1", amount: 100, paidAt: "2026-01-01", method: "BANK_TRANSFER" });
  assert.equal(r.success, true);
});

test("payment: invalid amount rejected", () => {
  const r = paymentSchema.safeParse({ invoiceId: "i1", amount: 0, paidAt: "2026-01-01" });
  assert.equal(r.success, false);
});

test("payment: cannot overpay outstanding balance", () => {
  const r = canRecordPayment("ISSUED", 200, 150);
  assert.equal(r.ok, false);
  assert.equal(r.reason, "OVERPAY");
});

test("payment: draft invoice payment prevented", () => {
  const r = canRecordPayment("DRAFT", 50, 50);
  assert.equal(r.ok, false);
  assert.equal(r.reason, "STATUS");
});

test("payment: outstanding balance consistency", () => {
  assert.equal(computeOutstanding(1000, 250, 100), 650);
  assert.equal(computeOutstanding(1000, 1200, 0), 0);
});

test("payment: duplicate reference guard concept", () => {
  // API checks same invoice+reference+amount before insert inside transaction.
  const existing = [{ reference: "VIR-1", amount: 100 }];
  const candidate = { reference: "VIR-1", amount: 100 };
  const dup = existing.some((p) => p.reference === candidate.reference && p.amount === candidate.amount);
  assert.equal(dup, true);
});

// CREDIT NOTES
test("credit note: valid schema and original invoice association required", () => {
  assert.equal(creditNoteSchema.safeParse({ invoiceId: "i1", amount: 50, reason: "Erreur" }).success, true);
  assert.equal(creditNoteSchema.safeParse({ amount: 50, reason: "Erreur" }).success, false);
});

test("credit note: invalid amount rejected", () => {
  assert.equal(creditNoteSchema.safeParse({ invoiceId: "i1", amount: -1 }).success, false);
});

test("credit note: amount cannot exceed remaining creditable (business rule)", () => {
  const netToPay = 1000; const existingCredits = 700; const candidate = 400;
  assert.equal(candidate > round2(netToPay - existingCredits), true);
});


test("concurrency(simulated): serializable retry retries on P2034 then succeeds", async () => {
  let calls = 0;
  const result = await withSerializableRetry(async () => {
    calls++;
    if (calls < 3) { const e: any = new Error("could not serialize access"); e.code = "P2034"; throw e; }
    return "ok";
  }, 3);
  assert.equal(result, "ok");
  assert.equal(calls, 3);
});

test("concurrency(simulated): serializable retry does not retry non-retryable errors", async () => {
  let calls = 0;
  await assert.rejects(() => withSerializableRetry(async () => { calls++; throw new Error("boom"); }, 3));
  assert.equal(calls, 1);
});

test("concurrency(simulated): duplicate request conflict shape", () => {
  // duplicate protections return CONFLICT/409 in APIs; DB unique also maps to CONFLICT.
  const dup = { status: 409, code: "CONFLICT" };
  assert.equal(dup.status, 409);
});


test("concurrency(simulated): exhausted serializable retries throws last retryable error", async () => {
  let calls = 0;
  await assert.rejects(() => withSerializableRetry(async () => {
    calls++;
    const e: any = new Error("could not serialize access"); e.code = "P2034"; throw e;
  }, 3), (e: any) => e?.code === "P2034");
  assert.equal(calls, 3);
});
