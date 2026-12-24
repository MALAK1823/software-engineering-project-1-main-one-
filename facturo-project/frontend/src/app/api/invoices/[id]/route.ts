import { NextRequest } from "next/server";
import { prisma } from "@/lib/server/db";
import { ok, fail, readJson, ApiError } from "@/lib/server/api";
import { requireApiUser, getIp } from "@/lib/server/request";
import { invoiceDraftSchema } from "@/lib/server/validators-finance";
import { calcInvoiceTotals, INVOICE_STATUS_LABELS, round2 } from "@/lib/server/finance";

type Ctx = { params: { id: string } };
function toDate(v?: string | null) { if (!v) return null; const d = new Date(v); return Number.isNaN(d.getTime()) ? null : d; }
const num = (v: any) => (v == null ? null : Number(v));

function mapInvoice(i: any) {
  const paid = round2((i.payments || []).reduce((s: number, p: any) => s + Number(p.amount), 0));
  const credited = round2((i.creditNotes || []).reduce((s: number, c: any) => s + Number(c.amount), 0));
  const netToPay = Number(i.netToPay);
  const outstanding = round2(Math.max(0, netToPay - paid - credited));
  return {
    ...i,
    subtotalHt: Number(i.subtotalHt), discountAmount: Number(i.discountAmount), netHt: Number(i.netHt),
    tvaAmount: Number(i.tvaAmount), totalTtc: Number(i.totalTtc), netToPay,
    tvaRate: num(i.tvaRate), discountRate: num(i.discountRate), stampAmount: num(i.stampAmount),
    retentionRate: num(i.retentionRate), advanceRecoveryAmount: num(i.advanceRecoveryAmount),
    lines: (i.lines || []).map((l: any) => ({ ...l, quantity: Number(l.quantity), unitPrice: Number(l.unitPrice), total: Number(l.total) })),
    payments: (i.payments || []).map((p: any) => ({ ...p, amount: Number(p.amount) })),
    creditNotes: (i.creditNotes || []).map((c: any) => ({ ...c, amount: Number(c.amount) })),
    paidAmount: paid,
    creditedAmount: credited,
    outstandingAmount: outstanding,
    statusLabel: INVOICE_STATUS_LABELS[i.status] || i.status,
  };
}

export async function GET(req: NextRequest, { params }: Ctx) {
  try {
    await requireApiUser(req, "invoices:read");
    const invoice = await prisma.invoice.findUnique({
      where: { id: params.id },
      include: {
        client: true, project: true, workStatement: true, lines: { orderBy: { position: "asc" } },
        payments: { orderBy: { paidAt: "desc" } }, creditNotes: { orderBy: { createdAt: "desc" } },
        statusHistory: { orderBy: { createdAt: "desc" } }, createdBy: { select: { id: true, name: true } }, validatedBy: { select: { id: true, name: true } },
      },
    });
    if (!invoice) throw new ApiError(404, "NOT_FOUND", "Facture introuvable.");
    return ok({ invoice: mapInvoice(invoice) });
  } catch (e) { return fail(e); }
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  try {
    const user = await requireApiUser(req, "invoices:write");
    const body = invoiceDraftSchema.partial().parse(await readJson(req));
    const existing = await prisma.invoice.findUnique({ where: { id: params.id }, include: { lines: true } });
    if (!existing) throw new ApiError(404, "NOT_FOUND", "Facture introuvable.");
    if (existing.status !== "DRAFT" && existing.status !== "REJECTED") {
      throw new ApiError(409, "INVALID_STATE", "Seuls les brouillons/rejetées peuvent être modifiés.");
    }

    const nextClientId = body.clientId ?? existing.clientId;
    const nextProjectId = body.projectId ?? existing.projectId;
    const [client, project] = await Promise.all([
      prisma.client.findUnique({ where: { id: nextClientId }, select: { id: true } }),
      prisma.project.findUnique({ where: { id: nextProjectId }, select: { id: true, clientId: true } }),
    ]);
    if (!client) throw new ApiError(400, "INVALID_RELATION", "Client introuvable.");
    if (!project) throw new ApiError(400, "INVALID_RELATION", "Projet introuvable.");
    if (project.clientId !== nextClientId) throw new ApiError(400, "INVALID_RELATION", "Le projet n'appartient pas au client sélectionné.");

    const nextWorkStatementId = body.workStatementId !== undefined ? (body.workStatementId ?? null) : existing.workStatementId;
    if (nextWorkStatementId) {
      const ws = await prisma.workStatement.findUnique({ where: { id: nextWorkStatementId }, select: { id: true, projectId: true } });
      if (!ws || ws.projectId !== nextProjectId) throw new ApiError(400, "INVALID_RELATION", "Situation de travaux invalide pour ce projet.");
    }

    const lines = body.lines ?? existing.lines.map((l) => ({ designation: l.designation, unit: l.unit, quantity: Number(l.quantity), unitPrice: Number(l.unitPrice) }));
    const totals = calcInvoiceTotals({
      lines,
      tvaRate: body.tvaRate !== undefined ? body.tvaRate : (existing.tvaRate == null ? null : Number(existing.tvaRate)),
      discountRate: body.discountRate !== undefined ? body.discountRate : (existing.discountRate == null ? null : Number(existing.discountRate)),
      stampAmount: body.stampAmount !== undefined ? body.stampAmount : (existing.stampAmount == null ? null : Number(existing.stampAmount)),
      retentionRate: body.retentionRate !== undefined ? body.retentionRate : (existing.retentionRate == null ? null : Number(existing.retentionRate)),
      advanceRecoveryAmount: body.advanceRecoveryAmount !== undefined ? body.advanceRecoveryAmount : (existing.advanceRecoveryAmount == null ? null : Number(existing.advanceRecoveryAmount)),
    });

    const invoice = await prisma.$transaction(async (tx) => {
      if (body.lines) {
        await tx.invoiceLine.deleteMany({ where: { invoiceId: existing.id } });
      }
      const updated = await tx.invoice.update({
        where: { id: existing.id },
        data: {
          ...(body.type !== undefined ? { type: body.type } : {}),
          ...(body.clientId !== undefined ? { clientId: body.clientId } : {}),
          ...(body.projectId !== undefined ? { projectId: body.projectId } : {}),
          ...(body.workStatementId !== undefined ? { workStatementId: body.workStatementId ?? null } : {}),
          ...(body.issueDate !== undefined ? { issueDate: toDate(body.issueDate) } : {}),
          ...(body.dueDate !== undefined ? { dueDate: toDate(body.dueDate) } : {}),
          ...(body.object !== undefined ? { object: body.object ?? null } : {}),
          ...(body.notes !== undefined ? { notes: body.notes ?? null } : {}),
          ...(body.tvaRate !== undefined ? { tvaRate: body.tvaRate ?? null } : {}),
          ...(body.discountRate !== undefined ? { discountRate: body.discountRate ?? null } : {}),
          ...(body.stampAmount !== undefined ? { stampAmount: body.stampAmount ?? null } : {}),
          ...(body.retentionRate !== undefined ? { retentionRate: body.retentionRate ?? null } : {}),
          ...(body.advanceRecoveryAmount !== undefined ? { advanceRecoveryAmount: body.advanceRecoveryAmount ?? null } : {}),
          ...(body.advanceRecoveryMode !== undefined ? { advanceRecoveryMode: body.advanceRecoveryMode ?? null } : {}),
          subtotalHt: totals.subtotalHt,
          discountAmount: totals.discountAmount,
          netHt: totals.netHt,
          tvaAmount: totals.tvaAmount,
          totalTtc: totals.totalTtc,
          netToPay: totals.netToPay,
          ...(body.lines ? { lines: { create: body.lines.map((l, idx) => ({ position: idx + 1, designation: l.designation, unit: l.unit ?? null, quantity: l.quantity, unitPrice: l.unitPrice, total: round2(Number(l.quantity) * Number(l.unitPrice)) })) } } : {}),
          // If editing a rejected invoice, keep it as draft-like? Better keep status; explicit submit action changes status.
        },
        include: { lines: { orderBy: { position: "asc" } } },
      });
      await tx.auditLog.create({ data: { actorId: user.id, actorEmail: user.email, actorRole: user.role, action: "UPDATE", entityType: "invoice", entityId: updated.id, summary: `Modification brouillon facture ${updated.id}`, ip: getIp(req), projectId: updated.projectId } });
      return updated;
    });

    return ok({ invoice: mapInvoice({ ...invoice, payments: [], creditNotes: [] }) });
  } catch (e) { return fail(e); }
}
