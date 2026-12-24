import { NextRequest } from "next/server";
import { clearSessionCookie, getSessionUserFromRequest, revokeSessionByToken, SESSION_COOKIE } from "@/lib/server/auth";
import { ok, fail } from "@/lib/server/api";
import { auditLog } from "@/lib/server/audit";
import { getIp } from "@/lib/server/request";

export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get(SESSION_COOKIE)?.value;
    const user = await getSessionUserFromRequest(req);
    if (user) {
      await auditLog({
        actorId: user.id,
        actorEmail: user.email,
        actorRole: user.role,
        action: "LOGOUT",
        entityType: "user",
        entityId: user.id,
        summary: `Déconnexion de ${user.name}`,
        ip: getIp(req),
      });
    }
    // Always revoke server-side session when a token is present (even if user lookup failed).
    await revokeSessionByToken(token);

    const res = ok({ loggedOut: true });
    clearSessionCookie(res);
    return res;
  } catch (e) {
    return fail(e);
  }
}
