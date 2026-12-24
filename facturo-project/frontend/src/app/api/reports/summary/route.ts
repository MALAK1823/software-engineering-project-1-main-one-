import { NextRequest } from "next/server";
import { prisma } from "@/lib/server/db";
import { ok, fail } from "@/lib/server/api";
import { requireApiUser } from "@/lib/server/request";
import { round2 } from "@/lib/server/finance";

export async function GET(req: NextRequest) {
  try {
    await requireApiUser(req, "reports:read");
    const [invoices, payments, projects, clients] = await Promise.all([
      prisma.invoice.findMany({ include: { payments: true, creditNotes: true, client: { select: { name: true } }, project: { select: { name: true } } } }),
      prisma.payment.findMany(),
      prisma.project.findMany(),
      prisma.client.findMany(),
    ]);
    const issued = invoices.filter((i) => !["DRAFT","REJECTED","CANCELLED","PENDING_VALIDATION"].includes(i.status));
    const totalInvoiced = round2(issued.reduce((s,i)=>s+Number(i.netToPay),0));
    const totalPaid = round2(payments.reduce((s,p)=>s+Number(p.amount),0));
    const totalOutstanding = round2(issued.reduce((s,i)=>{
      const paid = i.payments.reduce((a,p)=>a+Number(p.amount),0);
      const cred = i.creditNotes.reduce((a,c)=>a+Number(c.amount),0);
      return s + Math.max(0, Number(i.netToPay)-paid-cred);
    },0));
    return ok({
      summary: {
        clients: clients.length,
        projects: projects.length,
        invoices: invoices.length,
        issuedInvoices: issued.length,
        totalInvoiced,
        totalPaid,
        totalOutstanding,
      },
      invoices: issued.map((i)=>({
        id:i.id, publicNumber:i.publicNumber, status:i.status, client:i.client.name, project:i.project.name,
        dueDate: i.dueDate ? i.dueDate.toISOString().slice(0,10) : null,
        issueDate: i.issueDate ? i.issueDate.toISOString().slice(0,10) : null,
        netToPay:Number(i.netToPay),
        paid: round2(i.payments.reduce((a,p)=>a+Number(p.amount),0)),
        credited: round2(i.creditNotes.reduce((a,c)=>a+Number(c.amount),0)),
      })),
    });
  } catch (e) { return fail(e); }
}
