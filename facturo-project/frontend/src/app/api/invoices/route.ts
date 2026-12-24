import { NextRequest } from "next/server";
import { prisma } from "@/lib/server/db";
import { ok, fail, readJson, ApiError } from "@/lib/server/api";
import { requireApiUser, getIp } from "@/lib/server/request";
import { invoiceDraftSchema } from "@/lib/server/validators-finance";
import { calcInvoiceTotals, INVOICE_STATUS_LABELS } from "@/lib/server/finance";

function toDate(v?: string | null) { if (!v) return null; const d = new Date(v); return Number.isNaN(d.getTime()) ? null : d; }

export async function GET(req: NextRequest) {
  try {
    await requireApiUser(req, "invoices:read");
    const { searchParams } = new URL(req.url);
    const status = (searchParams.get("status") || "").trim();
    const q = (searchParams.get("q") || "").trim().toLowerCase();
    const invoices = await prisma.invoice.findMany({
      where: status ? { status: status as any } : undefined,
      orderBy: { createdAt: "desc" },
      include: { client: { select: { id: true, name: true } }, project: { select: { id: true, name: true } }, _count: { select: { payments: true, creditNotes: true } } },
    });
    const filtered = q ? invoices.filter((i) => `${i.publicNumber || i.id} ${i.client.name} ${i.project.name}`.toLowerCase().includes(q)) : invoices;
    return ok({ invoices: filtered.map((i) => ({
      ...i,
      subtotalHt: Number(i.subtotalHt), discountAmount: Number(i.discountAmount), netHt: Number(i.netHt),
      tvaAmount: Number(i.tvaAmount), totalTtc: Number(i.totalTtc), netToPay: Number(i.netToPay),
      statusLabel: INVOICE_STATUS_LABELS[i.status] || i.status,
    })) });
  } catch (e) { return fail(e); }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireApiUser(req, "invoices:write");
    const body = invoiceDraftSchema.parse(await readJson(req));

    const [client, project] = await Promise.all([
      prisma.client.findUnique({ where: { id: body.clientId }, select: { id: true } }),
      prisma.project.findUnique({ where: { id: body.projectId }, select: { id: true, clientId: true } }),
    ]);
    if (!client) throw new ApiError(400, "INVALID_RELATION", "Client introuvable.");
    if (!project) throw new ApiError(400, "INVALID_RELATION", "Projet introuvable.");
    if (project.clientId !== body.clientId) throw new ApiError(400, "INVALID_RELATION", "Le projet n'appartient pas au client sélectionné.");
    if (body.workStatementId) {
      const ws = await prisma.workStatement.findUnique({ where: { id: body.workStatementId }, select: { id: true, projectId: true } });
      if (!ws || ws.projectId !== body.projectId) throw new ApiError(400, "INVALID_RELATION", "Situation de travaux invalide pour ce projet.");
    }

    const totals = calcInvoiceTotals(body);
    const invoice = await prisma.$transaction(async (tx) => {
      const created = await tx.invoice.create({
        data: {
          type: body.type,
          status: "DRAFT",
          clientId: body.clientId,
          projectId: body.projectId,
          workStatementId: body.workStatementId ?? null,
          issueDate: toDate(body.issueDate),
          dueDate: toDate(body.dueDate),
          object: body.object ?? null,
          notes: body.notes ?? null,
          tvaRate: body.tvaRate ?? null,
          discountRate: body.discountRate ?? null,
          stampAmount: body.stampAmount ?? null,
          retentionRate: body.retentionRate ?? null,
          advanceRecoveryAmount: body.advanceRecoveryAmount ?? null,
          advanceRecoveryMode: body.advanceRecoveryMode ?? null,
          subtotalHt: totals.subtotalHt,
          discountAmount: totals.discountAmount,
          netHt: totals.netHt,
          tvaAmount: totals.tvaAmount,
          totalTtc: totals.totalTtc,
          netToPay: totals.netToPay,
          createdById: user.id,
          lines: { create: body.lines.map((l, idx) => ({ position: idx + 1, designation: l.designation, unit: l.unit ?? null, quantity: l.quantity, unitPrice: l.unitPrice, total: round2From(l.quantity, l.unitPrice) })) },
          statusHistory: { create: { fromStatus: null, toStatus: "DRAFT", actorId: user.id } },
        },
        include: { lines: true },
      });
      await tx.auditLog.create({ data: { actorId: user.id, actorEmail: user.email, actorRole: user.role, action: "CREATE", entityType: "invoice", entityId: created.id, summary: `Création brouillon facture ${created.id}`, metadata: { projectId: created.projectId, clientId: created.clientId }, ip: getIp(req), projectId: created.projectId } });
      return created;
    });

    return ok({ invoice: { ...invoice, statusLabel: INVOICE_STATUS_LABELS[invoice.status] } }, 201);
  } catch (e) { return fail(e); }
}

function round2From(q: number, p: number) { return Math.round((q * p + Number.EPSILON) * 100) / 100; }
