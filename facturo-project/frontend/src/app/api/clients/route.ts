import { NextRequest } from "next/server";
import { prisma } from "@/lib/server/db";
import { ok, fail, readJson, ApiError } from "@/lib/server/api";
import { requireApiUser, getIp } from "@/lib/server/request";
import { clientSchema } from "@/lib/server/validators";
import { auditLog } from "@/lib/server/audit";

export async function GET(req: NextRequest) {
  try {
    await requireApiUser(req, "clients:read");
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") || "").trim();
    const clients = await prisma.client.findMany({
      where: q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { city: { contains: q, mode: "insensitive" } },
              { contact: { contains: q, mode: "insensitive" } },
              { email: { contains: q, mode: "insensitive" } },
            ],
          }
        : undefined,
      orderBy: { createdAt: "desc" },
      include: {
        _count: { select: { projects: true, documents: true } },
        projects: { select: { amountHt: true } },
      },
    });

    const data = clients.map((c) => ({
      id: c.id,
      name: c.name,
      city: c.city,
      address: c.address,
      contact: c.contact,
      email: c.email,
      phone: c.phone,
      nif: c.nif,
      nis: c.nis,
      rc: c.rc,
      ai: c.ai,
      projectsCount: c._count.projects,
      documentsCount: c._count.documents,
      contractsTotal: c.projects.reduce((s, p) => s + Number(p.amountHt), 0),
      createdAt: c.createdAt,
    }));

    return ok({ clients: data });
  } catch (e) {
    return fail(e);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireApiUser(req, "clients:write");
    const body = clientSchema.parse(await readJson(req));

    const existing = await prisma.client.findFirst({
      where: { name: { equals: body.name, mode: "insensitive" } },
      select: { id: true },
    });
    if (existing) {
      throw new ApiError(409, "CONFLICT", "Un client avec ce nom existe déjà.");
    }

    const client = await prisma.client.create({
      data: {
        name: body.name,
        city: body.city ?? null,
        address: body.address ?? null,
        contact: body.contact ?? null,
        email: body.email ?? null,
        phone: body.phone ?? null,
        nif: body.nif ?? null,
        nis: body.nis ?? null,
        rc: body.rc ?? null,
        ai: body.ai ?? null,
        notes: body.notes ?? null,
      },
    });

    await auditLog({
      actorId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      action: "CREATE",
      entityType: "client",
      entityId: client.id,
      summary: `Création du client ${client.name}`,
      ip: getIp(req),
    });

    return ok({ client }, 201);
  } catch (e) {
    return fail(e);
  }
}
