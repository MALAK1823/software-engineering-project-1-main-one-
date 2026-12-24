import { NextRequest } from "next/server";
import { prisma } from "@/lib/server/db";
import { ok, fail, readJson } from "@/lib/server/api";
import { requireApiUser, getIp } from "@/lib/server/request";
import { auditLog } from "@/lib/server/audit";
import { z } from "zod";

const schema = z.object({ key: z.string().min(1), value: z.any() });

export async function GET(req: NextRequest) {
  try {
    await requireApiUser(req, "settings:read");
    const settings = await prisma.appSetting.findMany({ orderBy: { key: "asc" } });
    return ok({ settings });
  } catch (e) { return fail(e); }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireApiUser(req, "settings:write");
    const body = schema.parse(await readJson(req));
    const setting = await prisma.appSetting.upsert({ where: { key: body.key }, update: { value: body.value }, create: { key: body.key, value: body.value } });
    await auditLog({ actorId: user.id, actorEmail: user.email, actorRole: user.role, action:"UPDATE", entityType:"app_setting", entityId: setting.key, summary:`Mise à jour paramètre ${setting.key}`, ip: getIp(req) });
    return ok({ setting });
  } catch (e) { return fail(e); }
}
