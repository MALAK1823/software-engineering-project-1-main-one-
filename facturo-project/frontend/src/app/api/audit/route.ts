import { NextRequest } from "next/server";
import { prisma } from "@/lib/server/db";
import { ok, fail } from "@/lib/server/api";
import { requireApiUser } from "@/lib/server/request";

export async function GET(req: NextRequest) {
  try {
    await requireApiUser(req, "audit:read");
    const { searchParams } = new URL(req.url);
    const limit = Math.min(Number(searchParams.get("limit") || 100), 200);
    const entityType = searchParams.get("entityType") || undefined;
    const logs = await prisma.auditLog.findMany({
      where: { ...(entityType ? { entityType } : {}) },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    return ok({ logs });
  } catch (e) { return fail(e); }
}
