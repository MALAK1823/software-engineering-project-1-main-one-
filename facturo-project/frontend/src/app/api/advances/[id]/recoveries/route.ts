import { NextRequest } from "next/server";
import { prisma } from "@/lib/server/db";
import { ok, fail, readJson, ApiError } from "@/lib/server/api";
import { requireApiUser, getIp } from "@/lib/server/request";
import { recoverySchema } from "@/lib/server/validators-finance";
import { round2 } from "@/lib/server/finance";
import { withSerializableRetry, isUniqueError } from "@/lib/server/db-tx";

type Ctx = { params: { id: string } };

export async function POST(req: NextRequest, { params }: Ctx) {
  try {
    const user = await requireApiUser(req, "advances:write");
    const body = recoverySchema.parse(await readJson(req));

    const result = await withSerializableRetry(() => prisma.$transaction(async (tx) => {
      const advance = await tx.advance.findUnique({
        where: { id: params.id },
        include: { recoveryApplications: true, project: { select: { id: true, name: true } } },
      });
      if (!advance) throw new ApiError(404, "NOT_FOUND", "Avance introuvable.");

      const invoice = await tx.invoice.findUnique({ where: { id: body.invoiceId }, select: { id: true, projectId: true, clientId: true, status: true } });
      if (!invoice) throw new ApiError(400, "INVALID_RELATION", "Facture associée introuvable.");
      if (invoice.projectId !== advance.projectId || invoice.clientId !== advance.clientId) {
        throw new ApiError(400, "INVALID_RELATION", "La facture doit appartenir au même projet/client que l'avance.");
      }
      if (invoice.status === "DRAFT" || invoice.status === "REJECTED" || invoice.status === "CANCELLED") {
        throw new ApiError(409, "INVALID_STATE", "Impossible de récupérer une avance sur une facture brouillon/rejetée/annulée.");
      }

      const already = advance.recoveryApplications.find((r) => r.invoiceId === body.invoiceId);
      if (already) throw new ApiError(409, "CONFLICT", "Une récupération existe déjà pour cette avance et cette facture.");

      const recovered = round2(advance.recoveryApplications.reduce((s, r) => s + Number(r.amount), 0));
      const remaining = round2(Number(advance.amount) - recovered);
      if (body.amount > remaining + 0.0001) {
        throw new ApiError(400, "INVALID_AMOUNT", "Le montant récupéré dépasse le solde disponible de l'avance.");
      }

      const recovery = await tx.advanceRecovery.create({
        data: { advanceId: advance.id, invoiceId: body.invoiceId, amount: body.amount },
      });

      const newRecovered = round2(recovered + body.amount);
      await tx.advance.update({ where: { id: advance.id }, data: { recoveredAmount: newRecovered } });

      await tx.auditLog.create({
        data: {
          actorId: user.id, actorEmail: user.email, actorRole: user.role,
          action: "CREATE", entityType: "advance_recovery", entityId: recovery.id,
          summary: `Récupération d'avance ${body.amount} DA sur facture ${invoice.id}`,
          metadata: { advanceId: advance.id, invoiceId: invoice.id, amount: body.amount },
          ip: getIp(req), projectId: advance.projectId,
        },
      });

      return recovery;
    }, { isolationLevel: "Serializable" }));

    return ok({ recovery: result }, 201);
  } catch (e) {
    if (isUniqueError(e)) return fail(new ApiError(409, "CONFLICT", "Une récupération identique existe déjà (conflit de concurrence)."));
    return fail(e);
  }
}
