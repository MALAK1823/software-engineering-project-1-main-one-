import "server-only";
import { NextRequest } from "next/server";
import { getSessionUserFromRequest, type SessionUser } from "./auth";
import { ApiError } from "./api";
import { hasPermission, type Permission } from "./rbac";

export async function requireApiUser(req: NextRequest, permission?: Permission): Promise<SessionUser> {
  const user = await getSessionUserFromRequest(req);
  if (!user) throw new ApiError(401, "UNAUTHORIZED", "Authentification requise.");
  if (permission && !hasPermission(user.role, permission)) {
    throw new ApiError(403, "FORBIDDEN", "Vous n'avez pas les droits nécessaires pour cette action.");
  }
  return user;
}

export function getIp(req: NextRequest) {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || null;
}
