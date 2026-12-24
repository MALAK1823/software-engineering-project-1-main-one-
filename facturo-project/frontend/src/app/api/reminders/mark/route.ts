import { NextRequest } from "next/server";
import { prisma } from "@/lib/server/db";
import { ok, fail, readJson, ApiError } from "@/lib/server/api";
import { requireApiUser, getIp } from "@/lib/server/request";
import { isUniqueError } from "@/lib/server/db-tx";
import { z } from "zod";

const schema = z.object({ invoiceId: z.string().min(1), note: z.string().trim().max(500).optional() });

export async function POST(req: NextRequest) {
  try {
    const user = await requireApiUser(req, "invoices:read");
    const body = schema.parse(await readJson(req));
    const inv = await prisma.invoice.findUnique({ where: { id: body.invoiceId }, select: { id: true, publicNumber: true, projectId: true } });
    if (!inv) throw new ApiError(404, "NOT_FOUND", "Facture introuvable.");

    // Manual reminder: periodKey = day. Prevents duplicate manual reminder for same invoice/day (AC US-039).
    const periodKey = new Date().toISOString().slice(0, 10);
    const reminder = await prisma.reminder.create({
      data: {
        invoiceId: inv.id,
        kind: "MANUAL",
        periodKey,
        note: body.note || null,
        createdById: user.id,
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: user.id, actorEmail: user.email, actorRole: user.role,
        action: "CREATE", entityType: "reminder", entityId: reminder.id,
        summary: `Relance enregistrée pour facture ${inv.publicNumber || inv.id}`,
        metadata: { invoiceId: inv.id, note: body.note || null, periodKey }, ip: getIp(req), projectId: inv.projectId,
      },
    });
    return ok({ reminder }, 201);
  } catch (e) {
    if (isUniqueError(e)) return fail(new ApiError(409, "CONFLICT", "Une relance a déjà été enregistrée pour cette facture sur cette période."));
    return fail(e);
  }
}
