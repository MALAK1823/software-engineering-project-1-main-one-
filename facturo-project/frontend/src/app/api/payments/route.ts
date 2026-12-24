import { NextRequest } from "next/server";
import { prisma } from "@/lib/server/db";
import { ok, fail, readJson, ApiError } from "@/lib/server/api";
import { requireApiUser, getIp } from "@/lib/server/request";
import { paymentSchema } from "@/lib/server/validators-finance";
import { round2 } from "@/lib/server/finance";
import { withSerializableRetry, isUniqueError } from "@/lib/server/db-tx";

export async function GET(req: NextRequest) {
  try {
    await requireApiUser(req, "payments:read");
    const { searchParams } = new URL(req.url);
    const invoiceId = (searchParams.get("invoiceId") || "").trim();
    const payments = await prisma.payment.findMany({
      where: invoiceId ? { invoiceId } : undefined,
      orderBy: { paidAt: "desc" },
      include: { invoice: { select: { id: true, publicNumber: true, status: true, project: { select: { name: true } }, client: { select: { name: true } } } }, recordedBy: { select: { id: true, name: true } } },
    });
    return ok({ payments: payments.map((p) => ({ ...p, amount: Number(p.amount) })) });
  } catch (e) { return fail(e); }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireApiUser(req, "payments:write");
    const body = paymentSchema.parse(await readJson(req));

    const payment = await withSerializableRetry(() => prisma.$transaction(async (tx) => {
      const invoice = await tx.invoice.findUnique({
        where: { id: body.invoiceId },
        include: { payments: true, creditNotes: true },
      });
      if (!invoice) throw new ApiError(400, "INVALID_RELATION", "Facture introuvable.");
      if (["DRAFT","REJECTED","CANCELLED","PENDING_VALIDATION"].includes(invoice.status)) {
        throw new ApiError(409, "INVALID_STATE", "Le paiement ne peut être enregistré que sur une facture validée/émise.");
      }
      const paid = round2(invoice.payments.reduce((s, p) => s + Number(p.amount), 0));
      const credited = round2(invoice.creditNotes.reduce((s, c) => s + Number(c.amount), 0));
      const outstanding = round2(Number(invoice.netToPay) - paid - credited);
      if (body.amount > outstanding + 0.0001) throw new ApiError(400, "INVALID_AMOUNT", "Le montant dépasse le solde restant dû.");

      // Duplicate guard: same invoice+reference+amount+date (best-effort; serializable tx reduces race window)
      if (body.reference) {
        const dup = await tx.payment.findFirst({ where: { invoiceId: invoice.id, reference: body.reference, amount: body.amount } });
        if (dup) throw new ApiError(409, "CONFLICT", "Un paiement identique (référence/montant) existe déjà pour cette facture.");
      }

      const created = await tx.payment.create({
        data: {
          invoiceId: invoice.id,
          amount: body.amount,
          paidAt: new Date(body.paidAt),
          method: body.method,
          reference: body.reference ?? null,
          note: body.note ?? null,
          recordedById: user.id,
        },
      });

      const newPaid = round2(paid + body.amount);
      const newOutstanding = round2(Number(invoice.netToPay) - newPaid - credited);
      const nextStatus = newOutstanding <= 0.0001 ? "PAID" : "PARTIALLY_PAID";
      await tx.invoice.update({ where: { id: invoice.id }, data: { status: nextStatus as any } });
      await tx.invoiceStatusHistory.create({ data: { invoiceId: invoice.id, fromStatus: invoice.status, toStatus: nextStatus as any, actorId: user.id, reason: "Paiement enregistré" } });
      await tx.auditLog.create({ data: { actorId: user.id, actorEmail: user.email, actorRole: user.role, action: "PAYMENT", entityType: "payment", entityId: created.id, summary: `Paiement ${body.amount} DA sur facture ${invoice.publicNumber || invoice.id}`, metadata: { invoiceId: invoice.id, amount: body.amount }, ip: getIp(req), projectId: invoice.projectId } });

      return created;
    }, { isolationLevel: "Serializable" }));

    return ok({ payment: { ...payment, amount: Number(payment.amount) } }, 201);
  } catch (e) {
    if (isUniqueError(e)) return fail(new ApiError(409, "CONFLICT", "Conflit de concurrence: paiement en double détecté."));
    return fail(e);
  }
}
