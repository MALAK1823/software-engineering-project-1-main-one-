import { NextRequest } from "next/server";
import { prisma } from "@/lib/server/db";
import { ok, fail, readJson, ApiError } from "@/lib/server/api";
import { requireApiUser, getIp } from "@/lib/server/request";
import { projectSchema } from "@/lib/server/validators";
import { auditLog } from "@/lib/server/audit";

function toDate(v?: string | null) {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
}

export async function GET(req: NextRequest) {
  try {
    await requireApiUser(req, "projects:read");
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") || "").trim();
    const status = (searchParams.get("status") || "").trim();
    const clientId = (searchParams.get("clientId") || "").trim();

    const projects = await prisma.project.findMany({
      where: {
        ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { reference: { contains: q, mode: "insensitive" } }, { contractRef: { contains: q, mode: "insensitive" } }] } : {}),
        ...(status ? { status: status as any } : {}),
        ...(clientId ? { clientId } : {}),
      },
      orderBy: { createdAt: "desc" },
      include: {
        client: { select: { id: true, name: true } },
        _count: { select: { workStatements: true, invoices: true, documents: true } },
      },
    });

    return ok({
      projects: projects.map((p) => ({
        ...p,
        amountHt: Number(p.amountHt),
        progressPct: Number(p.progressPct),
        advancePct: p.advancePct == null ? null : Number(p.advancePct),
        advanceFixed: p.advanceFixed == null ? null : Number(p.advanceFixed),
        retentionPct: p.retentionPct == null ? null : Number(p.retentionPct),
      })),
    });
  } catch (e) {
    return fail(e);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireApiUser(req, "projects:write");
    const body = projectSchema.parse(await readJson(req));

    const client = await prisma.client.findUnique({ where: { id: body.clientId }, select: { id: true } });
    if (!client) throw new ApiError(400, "INVALID_RELATION", "Client associé introuvable.");

    const project = await prisma.project.create({
      data: {
        clientId: body.clientId,
        name: body.name,
        reference: body.reference ?? null,
        location: body.location ?? null,
        contractType: body.contractType ?? null,
        contractRef: body.contractRef ?? null,
        contractDate: toDate(body.contractDate),
        orderNumber: body.orderNumber ?? null,
        amountHt: body.amountHt,
        startDate: toDate(body.startDate),
        endDate: toDate(body.endDate),
        delay: body.delay ?? null,
        status: body.status ?? "active",
        progressPct: body.progressPct ?? 0,
        paymentTerms: body.paymentTerms ?? null,
        milestones: body.milestones ?? null,
        advancePct: body.advancePct ?? null,
        advanceMode: body.advanceMode ?? null,
        advanceFixed: body.advanceFixed ?? null,
        retentionEnabled: body.retentionEnabled ?? false,
        retentionPct: body.retentionPct ?? null,
        stampEnabled: body.stampEnabled ?? false,
        notes: body.notes ?? null,
      },
    });

    await auditLog({
      actorId: user.id, actorEmail: user.email, actorRole: user.role,
      action: "CREATE", entityType: "project", entityId: project.id,
      summary: `Création du projet ${project.name}`,
      metadata: { clientId: project.clientId },
      ip: getIp(req), projectId: project.id,
    });

    return ok({ project }, 201);
  } catch (e) {
    return fail(e);
  }
}
