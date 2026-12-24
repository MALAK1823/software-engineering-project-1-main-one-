import { NextRequest } from "next/server";
import { prisma } from "@/lib/server/db";
import { ok, fail, ApiError } from "@/lib/server/api";
import { requireApiUser } from "@/lib/server/request";

type Ctx = { params: { id: string } };

export async function POST(req: NextRequest, { params }: Ctx) {
  try {
    const user = await requireApiUser(req, "dashboard:read");
    const n = await prisma.notification.findUnique({ where: { id: params.id } });
    if (!n) throw new ApiError(404, "NOT_FOUND", "Notification introuvable.");
    if (!(n.userId === user.id || n.role === user.role)) throw new ApiError(403, "FORBIDDEN", "Accès refusé.");
    const updated = await prisma.notification.update({ where: { id: n.id }, data: { readAt: n.readAt ?? new Date() } });
    return ok({ notification: updated });
  } catch (e) { return fail(e); }
}
