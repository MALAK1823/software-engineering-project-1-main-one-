import { NextRequest } from "next/server";
import { prisma } from "@/lib/server/db";
import { ok, fail, readJson, ApiError } from "@/lib/server/api";
import { requireApiUser, getIp } from "@/lib/server/request";
import { projectSchema } from "@/lib/server/validators";
import { auditLog } from "@/lib/server/audit";

type Ctx = { params: { id: string } };

function toDate(v?: string | null) {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
}

const mapProject = (p: any) => ({
  ...p,
  amountHt: Number(p.amountHt),
  progressPct: Number(p.progressPct),
  advancePct: p.advancePct == null ? null : Number(p.advancePct),
  advanceFixed: p.advanceFixed == null ? null : Number(p.advanceFixed),
  retentionPct: p.retentionPct == null ? null : Number(p.retentionPct),
  advances: p.advances?.map((a: any) => ({ ...a, amount: Number(a.amount), recoveredAmount: Number(a.recoveredAmount) })) ?? undefined,
  workStatements: p.workStatements?.map((w: any) => ({ ...w, progressPct: w.progressPct == null ? null : Number(w.progressPct), amountHt: w.amountHt == null ? null : Number(w.amountHt) })) ?? undefined,
});

export async function GET(req: NextRequest, { params }: Ctx) {
  try {
    await requireApiUser(req, "projects:read");
    const project = await prisma.project.findUnique({
      where: { id: params.id },
      include: {
        client: { select: { id: true, name: true, city: true } },
        workStatements: { orderBy: { createdAt: "desc" } },
        advances: { orderBy: { date: "desc" } },
        documents: { orderBy: { createdAt: "desc" }, take: 20 },
        invoices: { orderBy: { createdAt: "desc" }, select: { id: true, publicNumber: true, status: true, type: true, totalTtc: true, issueDate: true } },
      },
    });
    if (!project) throw new ApiError(404, "NOT_FOUND", "Projet introuvable.");
    return ok({ project: mapProject(project) });
  } catch (e) {
    return fail(e);
  }
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  try {
    const user = await requireApiUser(req, "projects:write");
    const body = projectSchema.partial().parse(await readJson(req));
    const existing = await prisma.project.findUnique({ where: { id: params.id }, select: { id: true } });
    if (!existing) throw new ApiError(404, "NOT_FOUND", "Projet introuvable.");

    if (body.clientId) {
      const client = await prisma.client.findUnique({ where: { id: body.clientId }, select: { id: true } });
      if (!client) throw new ApiError(400, "INVALID_RELATION", "Client associé introuvable.");
    }

    const project = await prisma.project.update({
      where: { id: params.id },
      data: {
        ...(body.clientId !== undefined ? { clientId: body.clientId } : {}),
        ...(body.name !== undefined ? { name: body.name } : {}),
        ...(body.reference !== undefined ? { reference: body.reference ?? null } : {}),
        ...(body.location !== undefined ? { location: body.location ?? null } : {}),
        ...(body.contractType !== undefined ? { contractType: body.contractType ?? null } : {}),
        ...(body.contractRef !== undefined ? { contractRef: body.contractRef ?? null } : {}),
        ...(body.contractDate !== undefined ? { contractDate: toDate(body.contractDate) } : {}),
        ...(body.orderNumber !== undefined ? { orderNumber: body.orderNumber ?? null } : {}),
        ...(body.amountHt !== undefined ? { amountHt: body.amountHt } : {}),
        ...(body.startDate !== undefined ? { startDate: toDate(body.startDate) } : {}),
        ...(body.endDate !== undefined ? { endDate: toDate(body.endDate) } : {}),
        ...(body.delay !== undefined ? { delay: body.delay ?? null } : {}),
        ...(body.status !== undefined ? { status: body.status } : {}),
        ...(body.progressPct !== undefined ? { progressPct: body.progressPct } : {}),
        ...(body.paymentTerms !== undefined ? { paymentTerms: body.paymentTerms ?? null } : {}),
        ...(body.milestones !== undefined ? { milestones: body.milestones ?? null } : {}),
        ...(body.advancePct !== undefined ? { advancePct: body.advancePct ?? null } : {}),
        ...(body.advanceMode !== undefined ? { advanceMode: body.advanceMode ?? null } : {}),
        ...(body.advanceFixed !== undefined ? { advanceFixed: body.advanceFixed ?? null } : {}),
        ...(body.retentionEnabled !== undefined ? { retentionEnabled: body.retentionEnabled } : {}),
        ...(body.retentionPct !== undefined ? { retentionPct: body.retentionPct ?? null } : {}),
        ...(body.stampEnabled !== undefined ? { stampEnabled: body.stampEnabled } : {}),
        ...(body.notes !== undefined ? { notes: body.notes ?? null } : {}),
      },
      include: { client: { select: { id: true, name: true } } },
    });

    await auditLog({
      actorId: user.id, actorEmail: user.email, actorRole: user.role,
      action: "UPDATE", entityType: "project", entityId: project.id,
      summary: `Modification du projet ${project.name}`,
      ip: getIp(req), projectId: project.id,
    });

    return ok({ project: mapProject(project) });
  } catch (e) {
    return fail(e);
  }
}
