import { NextRequest } from "next/server";
import { prisma } from "@/lib/server/db";
import { ok, fail, readJson, ApiError } from "@/lib/server/api";
import { requireApiUser, getIp } from "@/lib/server/request";
import { hasPermission } from "@/lib/rbac-rules";
import { INVOICE_STATUS_LABELS } from "@/lib/server/finance";
import { z } from "zod";
import { withSerializableRetry, isUniqueError } from "@/lib/server/db-tx";

type Ctx = { params: { id: string } };
const schema = z.object({
  action: z.enum(["SUBMIT", "APPROVE", "REJECT", "ISSUE"]),
  reason: z.string().trim().max(1000).optional(),
});

export async function POST(req: NextRequest, { params }: Ctx) {
  try {
    const user = await requireApiUser(req, "invoices:read"); // base auth; fine-grained below
    const body = schema.parse(await readJson(req));

    const result = await withSerializableRetry(() => prisma.$transaction(async (tx) => {
      const inv = await tx.invoice.findUnique({ where: { id: params.id }, include: { lines: true } });
      if (!inv) throw new ApiError(404, "NOT_FOUND", "Facture introuvable.");

      const from = inv.status;
      let to = from;
      let reason: string | null = body.reason?.trim() || null;

      if (body.action === "SUBMIT") {
        if (!hasPermission(user.role, "invoices:submit") && !hasPermission(user.role, "invoices:write")) throw new ApiError(403, "FORBIDDEN", "Action non autorisée.");
        if (from !== "DRAFT" && from !== "REJECTED") throw new ApiError(409, "INVALID_STATE", "Seul un brouillon/rejet peut être soumis à validation.");
        if (!inv.lines.length) throw new ApiError(400, "VALIDATION_ERROR", "La facture doit contenir au moins une ligne.");
        to = "PENDING_VALIDATION";
        reason = null;
      } else if (body.action === "APPROVE") {
        if (!hasPermission(user.role, "invoices:validate")) throw new ApiError(403, "FORBIDDEN", "Action non autorisée.");
        if (from !== "PENDING_VALIDATION") throw new ApiError(409, "INVALID_STATE", "Seule une facture en attente peut être validée.");
        // Provisional/configurable guard only (NOT BK FIRE-confirmed SoD policy).
        const approvalSetting = await tx.appSetting.findUnique({ where: { key: "approval_policy" } });
        const approvalCfg = (approvalSetting?.value as any) || {};
        const selfApprovalAllowed = approvalCfg.selfApprovalAllowed === true; // default false (provisional)
        if (!selfApprovalAllowed && inv.createdById && inv.createdById === user.id) {
          throw new ApiError(403, "SELF_APPROVAL_BLOCKED", "Auto-validation bloquée par un contrôle provisoire (non validé BK FIRE). Configurez approval_policy.selfApprovalAllowed après validation métier.");
        }
        to = "VALIDATED";
      } else if (body.action === "REJECT") {
        if (!hasPermission(user.role, "invoices:validate")) throw new ApiError(403, "FORBIDDEN", "Action non autorisée.");
        if (from !== "PENDING_VALIDATION") throw new ApiError(409, "INVALID_STATE", "Seule une facture en attente peut être rejetée.");
        if (!reason) throw new ApiError(400, "VALIDATION_ERROR", "Le motif de rejet est obligatoire.");
        to = "REJECTED";
      } else if (body.action === "ISSUE") {
        if (!hasPermission(user.role, "invoices:issue")) throw new ApiError(403, "FORBIDDEN", "Action non autorisée.");
        if (from !== "VALIDATED") throw new ApiError(409, "INVALID_STATE", "Seule une facture validée peut être émise.");
        if (inv.publicNumber) throw new ApiError(409, "CONFLICT", "Cette facture a déjà un numéro/émission.");
        // Block unsupported legal issuance: numbering/tax/legal rules not BK FIRE-validated.
        const numbering = await tx.appSetting.findUnique({ where: { key: "invoice_numbering" } });
        const cfg = (numbering?.value as any) || {};
        if (cfg.bkfireValidated !== true) {
          throw new ApiError(409, "ISSUANCE_BLOCKED", "Émission bloquée: la numérotation/règles légales de facture ne sont pas validées par BK FIRE. Configurez invoice_numbering.bkfireValidated=true uniquement après validation officielle.");
        }
        // Atomic numbering assignment (provisional configurable format)
        const prefix = String(cfg.prefix || "FAC");
        const year = new Date().getFullYear();
        const pad = Number(cfg.seqPadding || 4);
        // simple sequence from setting; transaction protects in single-instance dev
        const nextSeq = Number(cfg.nextSeq || 1);
        const seqStr = String(nextSeq).padStart(pad, "0");
        const publicNumber = String(cfg.format || "{prefix}-{year}-{seq}")
          .replace("{prefix}", prefix).replace("{year}", String(year)).replace("{seq}", seqStr);
        const exists = await tx.invoice.findUnique({ where: { publicNumber } });
        if (exists) throw new ApiError(409, "CONFLICT", "Conflit de numérotation. Vérifiez la configuration.");
        await tx.appSetting.update({ where: { key: "invoice_numbering" }, data: { value: { ...cfg, nextSeq: nextSeq + 1 } } });
        to = "ISSUED";
        const updated = await tx.invoice.update({
          where: { id: inv.id },
          data: { status: to, publicNumber, issuedAt: new Date(), validatedById: inv.validatedById, rejectionReason: null },
        });
        await tx.invoiceStatusHistory.create({ data: { invoiceId: inv.id, fromStatus: from, toStatus: to, actorId: user.id, reason: null } });
        await tx.auditLog.create({ data: { actorId: user.id, actorEmail: user.email, actorRole: user.role, action: "ISSUE", entityType: "invoice", entityId: inv.id, summary: `Émission facture ${publicNumber}`, metadata: { from, to, publicNumber }, ip: getIp(req), projectId: inv.projectId } });
        return updated;
      }

      if (from === to) throw new ApiError(409, "INVALID_STATE", "Transition invalide.");

      const updated = await tx.invoice.update({
        where: { id: inv.id },
        data: {
          status: to,
          ...(body.action === "APPROVE" ? { validatedById: user.id, validatedAt: new Date(), rejectionReason: null } : {}),
          ...(body.action === "REJECT" ? { rejectionReason: reason, validatedById: user.id, validatedAt: new Date() } : {}),
          ...(body.action === "SUBMIT" ? { rejectionReason: null } : {}),
        },
      });
      await tx.invoiceStatusHistory.create({ data: { invoiceId: inv.id, fromStatus: from, toStatus: to, actorId: user.id, reason } });
      await tx.auditLog.create({ data: { actorId: user.id, actorEmail: user.email, actorRole: user.role, action: body.action === "APPROVE" ? "APPROVE" : body.action === "REJECT" ? "REJECT" : "STATUS_CHANGE", entityType: "invoice", entityId: inv.id, summary: `Facture ${inv.id}: ${from} -> ${to}`, metadata: { from, to, reason }, ip: getIp(req), projectId: inv.projectId } });
      return updated;
    }, { isolationLevel: "Serializable" }));

    return ok({ invoice: { ...result, statusLabel: INVOICE_STATUS_LABELS[result.status] } });
  } catch (e) { return fail(e); }
}
