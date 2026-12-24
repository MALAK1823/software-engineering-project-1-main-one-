import { NextRequest } from "next/server";
import { prisma } from "@/lib/server/db";
import { ok, fail, readJson, ApiError } from "@/lib/server/api";
import { requireApiUser, getIp } from "@/lib/server/request";
import { auditLog } from "@/lib/server/audit";
import { z } from "zod";

type Ctx = { params: { id: string } };
const schema = z.object({
  name: z.string().trim().min(2).optional(),
  phone: z.string().trim().optional().nullable(),
  role: z.enum(["resp","prep","val","chan","adm"]).optional(),
  status: z.enum(["active","inactive"]).optional(),
});

export async function PATCH(req: NextRequest, { params }: Ctx) {
  try {
    const actor = await requireApiUser(req, "users:write");
    const body = schema.parse(await readJson(req));
    const existing = await prisma.user.findUnique({ where: { id: params.id } });
    if (!existing) throw new ApiError(404, "NOT_FOUND", "Utilisateur introuvable.");
    if (actor.id === existing.id && body.status === "inactive") {
      throw new ApiError(400, "INVALID_STATE", "Vous ne pouvez pas désactiver votre propre compte.");
    }
    const updated = await prisma.user.update({
      where: { id: params.id },
      data: {
        ...(body.name !== undefined ? { name: body.name } : {}),
        ...(body.phone !== undefined ? { phone: body.phone || null } : {}),
        ...(body.role !== undefined ? { role: body.role as any } : {}),
        ...(body.status !== undefined ? { status: body.status as any } : {}),
      },
      select: { id:true,email:true,name:true,phone:true,role:true,status:true },
    });
    await auditLog({ actorId: actor.id, actorEmail: actor.email, actorRole: actor.role, action:"UPDATE", entityType:"user", entityId: updated.id, summary:`Mise à jour utilisateur ${updated.email}`, metadata: body, ip: getIp(req) });
    return ok({ user: updated });
  } catch (e) { return fail(e); }
}
