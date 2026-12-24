import { round2 } from "./finance";

export function canTransitionInvoiceStatus(from: string, action: string) {
  if (action === "SUBMIT") return from === "DRAFT" || from === "REJECTED";
  if (action === "APPROVE") return from === "PENDING_VALIDATION";
  if (action === "REJECT") return from === "PENDING_VALIDATION";
  if (action === "ISSUE") return from === "VALIDATED";
  return false;
}

export function computeOutstanding(netToPay: number, paid: number, credited: number) {
  return round2(Math.max(0, round2(netToPay) - round2(paid) - round2(credited)));
}

export function canRecordPayment(invoiceStatus: string, amount: number, outstanding: number) {
  if (!["ISSUED", "VALIDATED", "PARTIALLY_PAID", "PAID"].includes(invoiceStatus)) return { ok: false, reason: "STATUS" };
  if (!(amount > 0)) return { ok: false, reason: "AMOUNT" };
  if (round2(amount) > round2(outstanding) + 0.0001) return { ok: false, reason: "OVERPAY" };
  return { ok: true as const };
}

export function canRecoverAdvance(recovered: number, advanceAmount: number, amount: number, invoiceStatus: string) {
  if (["DRAFT", "REJECTED", "CANCELLED"].includes(invoiceStatus)) return { ok: false, reason: "STATUS" };
  if (!(amount > 0)) return { ok: false, reason: "AMOUNT" };
  const remaining = round2(advanceAmount - recovered);
  if (round2(amount) > remaining + 0.0001) return { ok: false, reason: "EXCEEDS" };
  return { ok: true as const, remaining };
}
