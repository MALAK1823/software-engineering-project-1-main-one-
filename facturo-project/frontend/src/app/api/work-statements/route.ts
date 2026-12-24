import { NextRequest } from "next/server";
import { prisma } from "@/lib/server/db";
import { ok, fail, readJson, ApiError } from "@/lib/server/api";
import { requireApiUser, getIp } from "@/lib/server/request";
import { workStatementSchema } from "@/lib/server/validators";
import { auditLog } from "@/lib/server/audit";

function toDate(v?: string | null) {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
}

export async function GET(req: NextRequest) {
  try {
    await requireApiUser(req, "progress:read");
    const { searchParams } = new URL(req.url);
    const projectId = (searchParams.get("projectId") || "").trim();
    const items = await prisma.workStatement.findMany({
      where: projectId ? { projectId } : undefined,
      orderBy: { createdAt: "desc" },
      include: { project: { select: { id: true, name: true, client: { select: { name: true } } } }, createdBy: { select: { id: true, name: true } } },
    });
    return ok({
      workStatements: items.map((w) => ({
        ...w,
        progressPct: w.progressPct == null ? null : Number(w.progressPct),
        amountHt: w.amountHt == null ? null : Number(w.amountHt),
      })),
    });
  } catch (e) {
    return fail(e);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireApiUser(req, "progress:write");
    const body = workStatementSchema.parse(await readJson(req));
    const project = await prisma.project.findUnique({ where: { id: body.projectId }, select: { id: true, name: true, progressPct: true } });
    if (!project) throw new ApiError(400, "INVALID_RELATION", "Projet associé introuvable.");

    const ws = await prisma.workStatement.create({
      data: {
        projectId: body.projectId,
        label: body.label,
        periodStart: toDate(body.periodStart),
        periodEnd: toDate(body.periodEnd),
        progressPct: body.progressPct ?? null,
        amountHt: body.amountHt ?? null,
        notes: body.notes ?? null,
        createdById: user.id,
      },
    });

    // Update project progress if a higher/equal explicit progress was provided.
    if (body.progressPct != null && Number(body.progressPct) >= Number(project.progressPct)) {
      await prisma.project.update({ where: { id: project.id }, data: { progressPct: body.progressPct } });
    }

    await auditLog({
      actorId: user.id, actorEmail: user.email, actorRole: user.role,
      action: "CREATE", entityType: "work_statement", entityId: ws.id,
      summary: `Création situation/avancement "${ws.label}" pour ${project.name}`,
      metadata: { projectId: project.id, progressPct: body.progressPct ?? null },
      ip: getIp(req), projectId: project.id,
    });

    return ok({ workStatement: ws }, 201);
  } catch (e) {
    return fail(e);
  }
}
