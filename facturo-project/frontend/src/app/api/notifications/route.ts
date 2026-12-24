import { NextRequest } from "next/server";
import { prisma } from "@/lib/server/db";
import { ok, fail } from "@/lib/server/api";
import { requireApiUser } from "@/lib/server/request";

export async function GET(req: NextRequest) {
  try {
    const user = await requireApiUser(req, "dashboard:read");
    const items = await prisma.notification.findMany({
      where: { OR: [{ userId: user.id }, { role: user.role as any }] },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    const unreadCount = items.filter((n) => !n.readAt).length;
    return ok({ notifications: items, unreadCount });
  } catch (e) { return fail(e); }
}
