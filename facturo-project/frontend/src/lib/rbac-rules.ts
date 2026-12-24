export type RoleKey = "resp" | "prep" | "val" | "chan" | "adm";

export type Permission =
  | "dashboard:read"
  | "clients:read"
  | "clients:write"
  | "projects:read"
  | "projects:write"
  | "progress:read"
  | "progress:write"
  | "invoices:read"
  | "invoices:write"
  | "invoices:submit"
  | "invoices:validate"
  | "invoices:issue"
  | "payments:read"
  | "payments:write"
  | "advances:read"
  | "advances:write"
  | "documents:read"
  | "documents:write"
  | "credits:read"
  | "credits:write"
  | "reports:read"
  | "audit:read"
  | "users:read"
  | "users:write"
  | "settings:read"
  | "settings:write";

export const ROLE_PERMISSIONS: Record<RoleKey, readonly Permission[]> = {
  resp: [
    "dashboard:read", "clients:read", "projects:read", "progress:read",
    "invoices:read", "payments:read", "advances:read", "documents:read",
    "credits:read", "reports:read", "audit:read",
  ],
  prep: [
    "dashboard:read", "clients:read", "clients:write", "projects:read", "projects:write",
    "progress:read", "progress:write", "invoices:read", "invoices:write", "invoices:submit",
    "payments:read", "payments:write", "advances:read", "advances:write",
    "documents:read", "documents:write", "credits:read", "credits:write", "reports:read",
  ],
  val: [
    "dashboard:read", "clients:read", "projects:read", "progress:read",
    "invoices:read", "invoices:validate", "invoices:issue",
    "payments:read", "advances:read", "documents:read", "credits:read", "audit:read",
  ],
  chan: [
    "dashboard:read", "clients:read", "projects:read", "progress:read", "progress:write",
    "documents:read", "documents:write",
  ],
  adm: [
    "dashboard:read", "users:read", "users:write", "settings:read", "settings:write", "audit:read",
  ],
};

export function hasPermission(role: RoleKey, permission: Permission): boolean {
  return (ROLE_PERMISSIONS[role] as readonly string[]).includes(permission);
}
