import { NextRequest } from "next/server";
import { prisma } from "@/lib/server/db";
import { ok, fail } from "@/lib/server/api";
import { requireApiUser } from "@/lib/server/request";
import { hasPermission } from "@/lib/rbac-rules";

export async function GET(req: NextRequest) {
  try {
    const user = await requireApiUser(req, "dashboard:read");
    const q = (new URL(req.url).searchParams.get("q") || "").trim();
    if (!q) return ok({ results: [] });
    const [clients, projects, invoices] = await Promise.all([
      hasPermission(user.role, "clients:read") ? prisma.client.findMany({ where: { name: { contains: q, mode: "insensitive" } }, take: 10 }) : Promise.resolve([]),
      hasPermission(user.role, "projects:read") ? prisma.project.findMany({ where: { name: { contains: q, mode: "insensitive" } }, take: 10, include: { client: { select: { name: true } } } }) : Promise.resolve([]),
      hasPermission(user.role, "invoices:read") ? prisma.invoice.findMany({ where: { OR: [{ publicNumber: { contains: q, mode: "insensitive" } }, { object: { contains: q, mode: "insensitive" } }] }, take: 10, include: { client: { select: { name: true } } } }) : Promise.resolve([]),
    ]);
    const results = [
      ...clients.map((c:any)=>({ type:"client", id:c.id, label:c.name })),
      ...projects.map((p:any)=>({ type:"project", id:p.id, label:p.name, sub:p.client?.name })),
      ...invoices.map((i:any)=>({ type:"invoice", id:i.id, label:i.publicNumber || i.id.slice(-6).toUpperCase(), sub:i.client?.name })),
    ];
    return ok({ results });
  } catch (e) { return fail(e); }
}
