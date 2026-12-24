import { NextRequest } from "next/server";
import { prisma } from "@/lib/server/db";
import { ok, fail, readJson, ApiError } from "@/lib/server/api";
import { requireApiUser, getIp } from "@/lib/server/request";
import { advanceSchema } from "@/lib/server/validators-finance";
import { auditLog } from "@/lib/server/audit";
import { round2 } from "@/lib/server/finance";

export async function GET(req: NextRequest) {
  try {
    await requireApiUser(req, "advances:read");
    const { searchParams } = new URL(req.url);
    const projectId = (searchParams.get("projectId") || "").trim();
    const advances = await prisma.advance.findMany({
      where: projectId ? { projectId } : undefined,
      orderBy: { date: "desc" },
      include: {
        client: { select: { id: true, name: true } },
        project: { select: { id: true, name: true } },
        recoveryApplications: { include: { invoice: { select: { id: true, publicNumber: true, status: true } } }, orderBy: { createdAt: "desc" } },
        createdBy: { select: { id: true, name: true } },
      },
    });
    const data = advances.map((a) => {
      const recovered = round2(a.recoveryApplications.reduce((s, r) => s + Number(r.amount), 0));
      const amount = Number(a.amount);
      return {
        ...a,
        amount,
        recoveredAmount: recovered,
        remainingAmount: round2(Math.max(0, amount - recovered)),
      };
    });
    return ok({ advances: data });
  } catch (e) { return fail(e); }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireApiUser(req, "advances:write");
    const body = advanceSchema.parse(await readJson(req));
    const project = await prisma.project.findUnique({ where: { id: body.projectId }, select: { id: true, clientId: true, name: true } });
    if (!project) throw new ApiError(400, "INVALID_RELATION", "Projet associé introuvable.");

    const advance = await prisma.$transaction(async (tx) => {
      const created = await tx.advance.create({
        data: {
          clientId: project.clientId,
          projectId: project.id,
          amount: body.amount,
          date: new Date(body.date),
          reference: body.reference ?? null,
          note: body.note ?? null,
          createdById: user.id,
        },
      });
      await tx.auditLog.create({
        data: {
          actorId: user.id, actorEmail: user.email, actorRole: user.role,
          action: "CREATE", entityType: "advance", entityId: created.id,
          summary: `Enregistrement avance ${body.amount} DA pour ${project.name}`,
          metadata: { projectId: project.id, amount: body.amount },
          ip: getIp(req), projectId: project.id,
        },
      });
      return created;
    });

    return ok({ advance }, 201);
  } catch (e) { return fail(e); }
}
