import { NextRequest } from "next/server";
import { prisma } from "@/lib/server/db";
import { ok, fail, readJson, ApiError } from "@/lib/server/api";
import { requireApiUser, getIp } from "@/lib/server/request";
import { creditNoteSchema } from "@/lib/server/validators-finance";
import { round2 } from "@/lib/server/finance";
import { withSerializableRetry, isUniqueError } from "@/lib/server/db-tx";

export async function GET(req: NextRequest) {
  try {
    await requireApiUser(req, "credits:read");
    const credits = await prisma.creditNote.findMany({
      orderBy: { createdAt: "desc" },
      include: { invoice: { select: { id: true, publicNumber: true, status: true, netToPay: true, client: { select: { name: true } }, project: { select: { name: true } } } } },
    });
    return ok({ credits: credits.map((c) => ({ ...c, amount: Number(c.amount), invoice: { ...c.invoice, netToPay: Number(c.invoice.netToPay) } })) });
  } catch (e) { return fail(e); }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireApiUser(req, "credits:write");
    const body = creditNoteSchema.parse(await readJson(req));
    const credit = await withSerializableRetry(() => prisma.$transaction(async (tx) => {
      const invoice = await tx.invoice.findUnique({ where: { id: body.invoiceId }, include: { creditNotes: true } });
      if (!invoice) throw new ApiError(400, "INVALID_RELATION", "Facture d'origine introuvable.");
      if (["DRAFT", "REJECTED", "CANCELLED"].includes(invoice.status)) throw new ApiError(409, "INVALID_STATE", "Avoir impossible sur une facture brouillon/rejetée/annulée.");
      const existing = round2(invoice.creditNotes.reduce((s, c) => s + Number(c.amount), 0));
      const remaining = round2(Number(invoice.netToPay) - existing);
      if (body.amount > remaining + 0.0001) throw new ApiError(400, "INVALID_AMOUNT", "Le montant de l'avoir dépasse le montant disponible.");
      const created = await tx.creditNote.create({
        data: {
          invoiceId: invoice.id,
          amount: body.amount,
          reason: body.reason ?? null,
          status: "DRAFT",
          issueDate: body.issueDate ? new Date(body.issueDate) : null,
        },
      });
      await tx.auditLog.create({ data: { actorId: user.id, actorEmail: user.email, actorRole: user.role, action: "CREATE", entityType: "credit_note", entityId: created.id, summary: `Création avoir ${body.amount} DA pour facture ${invoice.publicNumber || invoice.id}`, metadata: { invoiceId: invoice.id, amount: body.amount }, ip: getIp(req), projectId: invoice.projectId } });
      return created;
    }, { isolationLevel: "Serializable" }));

    return ok({ credit: { ...credit, amount: Number(credit.amount) } }, 201);
  } catch (e) {
    if (isUniqueError(e)) return fail(new ApiError(409, "CONFLICT", "Conflit de concurrence lors de la création de l'avoir."));
    return fail(e);
  }
}
