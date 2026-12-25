import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/server/db";
import { verifyPassword } from "@/lib/server/password";
import { createSession, setSessionCookie } from "@/lib/server/auth";
import { ok, fail, readJson, ApiError } from "@/lib/server/api";
import { auditLog } from "@/lib/server/audit";
import { getIp } from "@/lib/server/request";
import { consumeLoginRateLimit } from "@/lib/server/rate-limit";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = schema.parse(await readJson(req));
    const email = body.email.trim().toLowerCase();

    const rate = await consumeLoginRateLimit({ ip: getIp(req), email });
    if (!rate.ok) {
      const res = fail(new ApiError(429, "RATE_LIMITED", "Trop de tentatives de connexion. Réessayez plus tard."));
      res.headers.set("Retry-After", String(rate.retryAfterSeconds));
      return res;
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || user.status !== "active") {
      throw new ApiError(401, "INVALID_CREDENTIALS", "Email ou mot de passe incorrect.");
    }
    const valid = await verifyPassword(user.passwordHash, body.password);
    if (!valid) {
      throw new ApiError(401, "INVALID_CREDENTIALS", "Email ou mot de passe incorrect.");
    }

    await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    const { token, expiresAt } = await createSession(user.id, {
      ip: getIp(req) || undefined,
      userAgent: req.headers.get("user-agent") || undefined,
    });

    await auditLog({
      actorId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      action: "LOGIN",
      entityType: "user",
      entityId: user.id,
      summary: `Connexion de ${user.name}`,
      ip: getIp(req),
    });

    const res = ok({
      user: { id: user.id, email: user.email, name: user.name, role: user.role, status: user.status },
    });
    setSessionCookie(res, token, expiresAt);
    return res;
  } catch (e) {
    return fail(e);
  }
}
