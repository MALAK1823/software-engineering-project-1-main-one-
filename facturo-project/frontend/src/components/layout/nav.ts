import type { Role } from "@/data/demo";

export type NavItem = [key: string, label: string, tabs?: string[]];

export const NAV: Record<Role, NavItem[]> = {
  resp: [
    ["dash", "Tableau de bord"],
    ["clients", "Clients & projets", ["clients", "projects"]],
    ["invoices", "Facturation", ["invoices", "payments", "advances"]],
    ["relances", "Relances"],
    ["finance", "Finance", ["finance", "reports"]],
  ],
  prep: [
    ["dash", "Tableau de bord"],
    ["clients", "Clients & projets", ["clients", "projects", "docs"]],
    ["relances", "Relances"],
    ["invoices", "Facturation", ["invoices", "situations", "advances", "payments", "credits"]],
  ],
  val: [["dash", "Tableau de bord"], ["pending", "Validation", ["pending", "history", "rejected"]]],
  chan: [["dash", "Tableau de bord"], ["projects", "Mes projets", ["projects", "progress", "situations", "docs"]]],
  adm: [
    ["dash", "Tableau de bord"],
    ["users", "Utilisateurs", ["users", "newuser", "roles"]],
    ["settings", "Paramètres", ["settings", "log"]],
  ],
};

export const EXTRA: Record<Role, string[]> = {
  resp: ["client", "project", "invoice", "notifs", "profile", "relances"],
  prep: ["client", "project", "invoice", "new", "newpay", "notifs", "profile", "relances"],
  val: ["invoice", "notifs", "profile"],
  chan: ["project", "notifs", "profile"],
  adm: ["notifs", "profile"],
};

export const BCRUMB: Record<string, string> = {
  dash: "Tableau de bord",
  clients: "Clients & projets",
  projects: "Projets",
  relances: "Relances",
  invoices: "Facturation",
  advances: "Avances",
  situations: "Situations de travaux",
  payments: "Règlements",
  new: "Nouvelle facture",
  payment: "Règlement",
  newpay: "Nouveau règlement",
  pending: "Validation",
  history: "Historique",
  rejected: "Rejetées",
  progress: "Avancement",
  docs: "Documents",
  finance: "Finance",
  reports: "Rapports",
  users: "Utilisateurs",
  newuser: "Nouvel utilisateur",
  roles: "Rôles",
  settings: "Paramètres",
  log: "Activité",
  notifs: "Notifications",
  profile: "Mon profil",
  client: "Détails",
  project: "Détails",
  invoice: "Détails",
  credits: "Avoirs",
};

export function routeFor(key: string, arg?: string | number): string {
  const map: Record<string, string> = {
    dash: "/dashboard",
    clients: "/clients",
    projects: "/projects",
    relances: "/relances",
    invoices: "/invoices",
    advances: "/advances",
    situations: "/situations",
    payments: "/payments",
    new: "/invoices/new",
    payment: "/payments",
    newpay: "/payments/new",
    pending: "/validation",
    history: "/validation/history",
    rejected: "/validation/rejected",
    progress: "/progress",
    docs: "/documents",
    finance: "/finance",
    reports: "/reports",
    users: "/users",
    newuser: "/users/new",
    roles: "/roles",
    settings: "/settings",
    log: "/audit",
    notifs: "/notifications",
    profile: "/profile",
    client: "/clients",
    project: "/projects",
    invoice: "/invoices",
    credits: "/credits",
  };
  const base = map[key] || "/dashboard";
  if (arg !== undefined && arg !== null && String(arg) !== "") {
    if (key === "invoice" || key === "client" || key === "project") return `${base}/${arg}`;
  }
  return base;
}

export const PL: Record<string, string> = { ...BCRUMB };

export const IC: Record<string, string> = {
  dash: "layout-dashboard",
  clients: "users",
  projects: "folder-kanban",
  relances: "bell-ring",
  invoices: "file-text",
  advances: "wallet",
  situations: "clipboard-list",
  payments: "credit-card",
  pending: "shield-check",
  history: "history",
  rejected: "x-circle",
  progress: "hard-hat",
  docs: "folder-open",
  finance: "trending-up",
  reports: "bar-chart-3",
  users: "user-cog",
  newuser: "user-plus",
  roles: "shield",
  settings: "settings",
  log: "scroll-text",
  notifs: "bell",
  profile: "user",
  credits: "file-minus",
  new: "file-plus",
  newpay: "credit-card",
};

export function resolvePath(pathname: string): { key: string; id?: string } {
  const p = pathname.replace(/\/+$/, "") || "/";
  if (p === "/" || p === "/dashboard") return { key: "dash" };
  if (p === "/clients") return { key: "clients" };
  if (p.startsWith("/clients/")) return { key: "client", id: p.split("/")[2] };
  if (p === "/projects") return { key: "projects" };
  if (p.startsWith("/projects/")) return { key: "project", id: p.split("/")[2] };
  if (p === "/relances") return { key: "relances" };
  if (p === "/invoices") return { key: "invoices" };
  if (p === "/invoices/new") return { key: "new" };
  if (p.startsWith("/invoices/")) return { key: "invoice", id: p.split("/")[2] };
  if (p === "/advances") return { key: "advances" };
  if (p === "/situations" || p === "/progress") return { key: p === "/progress" ? "progress" : "situations" };
  if (p === "/payments") return { key: "payments" };
  if (p === "/payments/new") return { key: "newpay" };
  if (p === "/credits") return { key: "credits" };
  if (p === "/documents") return { key: "docs" };
  if (p === "/validation") return { key: "pending" };
  if (p === "/validation/history") return { key: "history" };
  if (p === "/validation/rejected") return { key: "rejected" };
  if (p === "/finance") return { key: "finance" };
  if (p === "/reports") return { key: "reports" };
  if (p === "/users") return { key: "users" };
  if (p === "/users/new") return { key: "newuser" };
  if (p === "/roles") return { key: "roles" };
  if (p === "/settings") return { key: "settings" };
  if (p === "/audit") return { key: "log" };
  if (p === "/notifications") return { key: "notifs" };
  if (p === "/profile") return { key: "profile" };
  return { key: "dash" };
}

export function breadcrumbKey(role: Role, key: string): string {
  const nav = NAV[role] || [];
  for (const item of nav) {
    if (item[0] === key) return item[0];
    if ((item[2] || []).includes(key)) return item[0];
  }
  // keep detail/extra keys mapped to a sensible parent when possible
  const alias: Record<string, string> = { client: "clients", project: "projects", invoice: "invoices", new: "invoices", payment: "payments", newpay: "payments", notifs: "dash", profile: "dash" };
  return alias[key] || key;
}

export function isAllowed(role: Role, key: string): boolean {
  const nav = NAV[role] || [];
  for (const item of nav) {
    if (item[0] === key) return true;
    if ((item[2] || []).includes(key)) return true;
  }
  const extra = EXTRA[role] || [];
  return extra.includes(key);
}
