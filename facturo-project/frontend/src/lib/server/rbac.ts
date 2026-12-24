import "server-only";
import type { RoleKey } from "@prisma/client";
import type { SessionUser } from "./auth";
import { ApiError } from "./api";
import { hasPermission as hasPermissionPure, type Permission } from "@/lib/rbac-rules";

export type { Permission } from "@/lib/rbac-rules";
export { ROLE_PERMISSIONS, hasPermission } from "@/lib/rbac-rules";

/**
 * Provisional RBAC mapping aligned with canonical docs (pending BK FIRE validation).
 * Backend enforcement is authoritative; frontend hiding is not sufficient.
 */
export const ROLE_LABELS: Record<RoleKey, string> = {
  resp: "Responsable",
  prep: "Préparateur",
  val: "Validateur",
  chan: "Chargé de chantier",
  adm: "Administrateur",
};

export function requirePermission(user: SessionUser | null, permission: Permission): SessionUser {
  if (!user) throw new ApiError(401, "UNAUTHORIZED", "Authentification requise.");
  if (!hasPermissionPure(user.role as RoleKey, permission)) {
    throw new ApiError(403, "FORBIDDEN", "Vous n'avez pas les droits nécessaires pour cette action.");
  }
  return user;
}

export function requireAnyPermission(user: SessionUser | null, permissions: Permission[]): SessionUser {
  if (!user) throw new ApiError(401, "UNAUTHORIZED", "Authentification requise.");
  if (!permissions.some((p) => hasPermissionPure(user.role as RoleKey, p))) {
    throw new ApiError(403, "FORBIDDEN", "Vous n'avez pas les droits nécessaires pour cette action.");
  }
  return user;
}

export function canAccess(role: RoleKey, resource: string): boolean {
  // coarse route/resource guard used by middleware/UI; fine-grained checks use permissions.
  const map: Record<RoleKey, string[]> = {
    resp: ["dashboard","clients","projects","invoices","payments","advances","credits","documents","relances","finance","reports","notifications","profile","audit"],
    prep: ["dashboard","clients","projects","invoices","payments","advances","credits","documents","relances","situations","notifications","profile"],
    val: ["dashboard","validation","invoices","notifications","profile","audit"],
    chan: ["dashboard","projects","progress","situations","documents","notifications","profile"],
    adm: ["dashboard","users","roles","settings","audit","notifications","profile"],
  };
  return (map[role] || []).includes(resource);
}
