import { NextRequest } from "next/server";
import { prisma } from "@/lib/server/db";
import { ok, fail } from "@/lib/server/api";
import { requireApiUser } from "@/lib/server/request";

export async function GET(req: NextRequest) {
  try {
    await requireApiUser(req, "invoices:read");
    const { searchParams } = new URL(req.url);
    const invoiceId = searchParams.get("invoiceId") || undefined;
    const reminders = await prisma.reminder.findMany({
      where: invoiceId ? { invoiceId } : undefined,
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        invoice: { select: { id: true, publicNumber: true, project: { select: { name: true } } } },
        createdBy: { select: { id: true, name: true } },
      },
    });
    return ok({ reminders });
  } catch (e) { return fail(e); }
}
