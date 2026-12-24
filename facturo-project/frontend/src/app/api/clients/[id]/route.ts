import { NextRequest } from "next/server";
import { prisma } from "@/lib/server/db";
import { ok, fail, readJson, ApiError } from "@/lib/server/api";
import { requireApiUser, getIp } from "@/lib/server/request";
import { clientSchema } from "@/lib/server/validators";
import { auditLog } from "@/lib/server/audit";

type Ctx = { params: { id: string } };

export async function GET(req: NextRequest, { params }: Ctx) {
  try {
    await requireApiUser(req, "clients:read");
    const client = await prisma.client.findUnique({
      where: { id: params.id },
      include: {
        projects: {
          orderBy: { createdAt: "desc" },
          select: { id: true, name: true, status: true, amountHt: true, progressPct: true, contractRef: true, contractDate: true },
        },
        documents: { orderBy: { createdAt: "desc" }, take: 20, select: { id: true, name: true, kind: true, createdAt: true } },
      },
    });
    if (!client) throw new ApiError(404, "NOT_FOUND", "Client introuvable.");
    return ok({
      client: {
        ...client,
        amountHtTotal: undefined,
        contractsTotal: client.projects.reduce((s, p) => s + Number(p.amountHt), 0),
      },
    });
  } catch (e) {
    return fail(e);
  }
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  try {
    const user = await requireApiUser(req, "clients:write");
    const body = clientSchema.partial().parse(await readJson(req));
    const existing = await prisma.client.findUnique({ where: { id: params.id } });
    if (!existing) throw new ApiError(404, "NOT_FOUND", "Client introuvable.");

    if (body.name) {
      const dup = await prisma.client.findFirst({
        where: { name: { equals: body.name, mode: "insensitive" }, NOT: { id: params.id } },
        select: { id: true },
      });
      if (dup) throw new ApiError(409, "CONFLICT", "Un client avec ce nom existe déjà.");
    }

    const client = await prisma.client.update({
      where: { id: params.id },
      data: {
        ...(body.name !== undefined ? { name: body.name } : {}),
        ...(body.city !== undefined ? { city: body.city ?? null } : {}),
        ...(body.address !== undefined ? { address: body.address ?? null } : {}),
        ...(body.contact !== undefined ? { contact: body.contact ?? null } : {}),
        ...(body.email !== undefined ? { email: body.email ?? null } : {}),
        ...(body.phone !== undefined ? { phone: body.phone ?? null } : {}),
        ...(body.nif !== undefined ? { nif: body.nif ?? null } : {}),
        ...(body.nis !== undefined ? { nis: body.nis ?? null } : {}),
        ...(body.rc !== undefined ? { rc: body.rc ?? null } : {}),
        ...(body.ai !== undefined ? { ai: body.ai ?? null } : {}),
        ...(body.notes !== undefined ? { notes: body.notes ?? null } : {}),
      },
    });

    await auditLog({
      actorId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      action: "UPDATE",
      entityType: "client",
      entityId: client.id,
      summary: `Modification du client ${client.name}`,
      ip: getIp(req),
    });

    return ok({ client });
  } catch (e) {
    return fail(e);
  }
}
