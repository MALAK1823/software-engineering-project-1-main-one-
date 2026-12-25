import { NextRequest } from "next/server";
import { prisma } from "@/lib/server/db";
import { ok, fail, readJson, ApiError } from "@/lib/server/api";
import { requireApiUser, getIp } from "@/lib/server/request";
import { hashPassword } from "@/lib/server/password";
import { auditLog } from "@/lib/server/audit";
import { z } from "zod";
import { ADMIN_PASSWORD_MIN_LENGTH } from "@/lib/server/bootstrap-admin";

const createSchema = z.object({
  email: z.string().email(),
  name: z.string().trim().min(2),
  phone: z.string().trim().optional().nullable(),
  role: z.enum(["resp","prep","val","chan","adm"]),
  password: z.string().min(ADMIN_PASSWORD_MIN_LENGTH),
});

export async function GET(req: NextRequest) {
  try {
    await requireApiUser(req, "users:read");
    const users = await prisma.user.findMany({ orderBy: { createdAt: "desc" }, select: { id:true,email:true,name:true,phone:true,role:true,status:true,createdAt:true,lastLoginAt:true } });
    return ok({ users });
  } catch (e) { return fail(e); }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireApiUser(req, "users:write");
    const body = createSchema.parse(await readJson(req));
    const exists = await prisma.user.findUnique({ where: { email: body.email.toLowerCase() } });
    if (exists) throw new ApiError(409, "CONFLICT", "Un utilisateur avec cet email existe déjà.");
    const created = await prisma.user.create({ data: { email: body.email.toLowerCase(), name: body.name, phone: body.phone || null, role: body.role as any, status: "active", passwordHash: await hashPassword(body.password) }, select: { id:true,email:true,name:true,role:true,status:true } });
    await auditLog({ actorId: user.id, actorEmail: user.email, actorRole: user.role, action:"CREATE", entityType:"user", entityId: created.id, summary:`Création utilisateur ${created.email}`, ip: getIp(req) });
    return ok({ user: created }, 201);
  } catch (e) { return fail(e); }
}
