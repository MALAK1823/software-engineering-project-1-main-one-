import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/server/db";
import { fail, ApiError } from "@/lib/server/api";
import { requireApiUser, getIp } from "@/lib/server/request";
import { readStoredFile } from "@/lib/server/storage";
import { auditLog } from "@/lib/server/audit";

type Ctx = { params: { id: string } };

export async function GET(req: NextRequest, { params }: Ctx) {
  try {
    const user = await requireApiUser(req, "documents:read");
    const doc = await prisma.document.findUnique({ where: { id: params.id } });
    if (!doc) throw new ApiError(404, "NOT_FOUND", "Document introuvable.");
    const bytes = await readStoredFile(doc.storagePath);

    await auditLog({
      actorId: user.id, actorEmail: user.email, actorRole: user.role,
      action: "DOWNLOAD", entityType: "document", entityId: doc.id,
      summary: `Téléchargement document: ${doc.originalName}`,
      ip: getIp(req),
    });

    const safeName = (doc.originalName || "document").replace(/[\r\n"\\]/g, "_");
    return new NextResponse(bytes, {
      headers: {
        "Content-Type": doc.mimeType || "application/octet-stream",
        "Content-Disposition": `attachment; filename="${encodeURIComponent(safeName)}"; filename*=UTF-8''${encodeURIComponent(safeName)}`,
        "Content-Length": String(bytes.length),
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (e) { return fail(e); }
}
