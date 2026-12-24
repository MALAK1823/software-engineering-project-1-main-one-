export function round2(n: number) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function calcInvoiceTotals(input: {
  lines: Array<{ quantity: number; unitPrice: number }>;
  tvaRate?: number | null;
  discountRate?: number | null;
  stampAmount?: number | null;
  retentionRate?: number | null;
  advanceRecoveryAmount?: number | null;
}) {
  const subtotalHt = round2(input.lines.reduce((s, l) => s + (Number(l.quantity) * Number(l.unitPrice)), 0));
  const discountAmount = round2(subtotalHt * (Number(input.discountRate || 0) / 100));
  const netHt = round2(Math.max(0, subtotalHt - discountAmount));
  const tvaAmount = round2(netHt * (Number(input.tvaRate || 0) / 100));
  const totalTtc = round2(netHt + tvaAmount + Number(input.stampAmount || 0));
  // Retention/advance recovery are deductions from net to pay; configurable/provisional.
  const retentionAmount = round2(netHt * (Number(input.retentionRate || 0) / 100));
  const advanceRecoveryAmount = round2(Number(input.advanceRecoveryAmount || 0));
  const netToPay = round2(Math.max(0, totalTtc - retentionAmount - advanceRecoveryAmount));
  return { subtotalHt, discountAmount, netHt, tvaAmount, totalTtc, retentionAmount, advanceRecoveryAmount, netToPay };
}

export const INVOICE_STATUS_LABELS: Record<string, string> = {
  DRAFT: "Brouillon",
  PENDING_VALIDATION: "En attente de validation",
  VALIDATED: "Validée",
  REJECTED: "Rejetée",
  ISSUED: "Émise",
  PARTIALLY_PAID: "Partiellement payée",
  PAID: "Payée",
  CANCELLED: "Annulée",
};
