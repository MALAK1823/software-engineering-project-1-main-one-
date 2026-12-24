import "server-only";
import { prisma } from "./db";
import type { Prisma, AuditAction, RoleKey } from "@prisma/client";

export async function auditLog(input: {
  actorId?: string | null;
  actorEmail?: string | null;
  actorRole?: RoleKey | null;
  action: AuditAction;
  entityType: string;
  entityId?: string | null;
  summary: string;
  metadata?: Prisma.InputJsonValue;
  ip?: string | null;
  projectId?: string | null;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: input.actorId ?? null,
        actorEmail: input.actorEmail ?? null,
        actorRole: input.actorRole ?? null,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId ?? null,
        summary: input.summary,
        metadata: input.metadata ?? undefined,
        ip: input.ip ?? null,
        projectId: input.projectId ?? null,
      },
    });
  } catch (e) {
    // Audit failure must not silently fake success of sensitive actions in final version;
    // for now log server-side and keep the action outcome explicit at call sites when needed.
    console.error("[AUDIT_LOG_FAILED]", e);
  }
}
