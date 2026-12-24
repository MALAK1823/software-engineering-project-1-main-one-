import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/server/db";
import { ok, fail, ApiError } from "@/lib/server/api";
import { requireApiUser, getIp } from "@/lib/server/request";
import { saveFile, readStoredFile } from "@/lib/server/storage";
import { auditLog } from "@/lib/server/audit";

const MAX_SIZE = 10 * 1024 * 1024;
const ALLOWED = new Set([
  "application/pdf","image/png","image/jpeg","image/webp",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/plain",
]);

function kindFromMime(mime: string) {
  if (mime === "application/pdf") return "SUPPORTING_DOCUMENT";
  return "OTHER";
}

export async function GET(req: NextRequest) {
  try {
    await requireApiUser(req, "documents:read");
    const { searchParams } = new URL(req.url);
    const clientId = searchParams.get("clientId") || undefined;
    const projectId = searchParams.get("projectId") || undefined;
    const docs = await prisma.document.findMany({
      where: { ...(clientId ? { clientId } : {}), ...(projectId ? { projectId } : {}) },
      orderBy: { createdAt: "desc" },
      include: {
        client: { select: { id: true, name: true } },
        project: { select: { id: true, name: true } },
        uploadedBy: { select: { id: true, name: true } },
      },
    });
    return ok({ documents: docs.map(d => ({ ...d, size: Number(d.size) })) });
  } catch (e) { return fail(e); }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireApiUser(req, "documents:write");
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) throw new ApiError(400, "VALIDATION_ERROR", "Fichier requis.");
    if (file.size <= 0 || file.size > MAX_SIZE) throw new ApiError(400, "VALIDATION_ERROR", "Taille de fichier invalide (max 10 Mo).");
    const mimeType = file.type || "application/octet-stream";
    if (!ALLOWED.has(mimeType)) throw new ApiError(400, "VALIDATION_ERROR", "Type de fichier non autorisé.");

    const clientId = String(form.get("clientId") || "") || null;
    const projectId = String(form.get("projectId") || "") || null;
    const kindRaw = String(form.get("kind") || "OTHER");
    const kind = ["CONTRACT","PV","ADMIN_ORDER","DELIVERY_NOTE","INVOICE_ATTACHMENT","SUPPORTING_DOCUMENT","OTHER"].includes(kindRaw) ? kindRaw : "OTHER";

    if (clientId) {
      const c = await prisma.client.findUnique({ where: { id: clientId }, select: { id: true } });
      if (!c) throw new ApiError(400, "INVALID_RELATION", "Client introuvable.");
    }
    if (projectId) {
      const p = await prisma.project.findUnique({ where: { id: projectId }, select: { id: true, clientId: true } });
      if (!p) throw new ApiError(400, "INVALID_RELATION", "Projet introuvable.");
      if (clientId && p.clientId !== clientId) throw new ApiError(400, "INVALID_RELATION", "Projet/client incohérents.");
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const originalName = file.name || "document";
    const storageName = `${Date.now()}-${originalName.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const storagePath = await saveFile(storageName, bytes);

    const doc = await prisma.document.create({
      data: {
        kind: kind as any,
        name: originalName,
        originalName,
        mimeType,
        size: file.size,
        storagePath,
        clientId,
        projectId,
        uploadedById: user.id,
      },
    });

    await auditLog({
      actorId: user.id, actorEmail: user.email, actorRole: user.role,
      action: "UPLOAD", entityType: "document", entityId: doc.id,
      summary: `Document téléversé: ${originalName}`,
      metadata: { clientId, projectId, size: file.size, mimeType }, ip: getIp(req),
    });

    return ok({ document: doc }, 201);
  } catch (e) { return fail(e); }
}
