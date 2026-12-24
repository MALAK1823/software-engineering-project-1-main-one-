import { NextRequest } from "next/server";
import { getSessionUserFromRequest } from "@/lib/server/auth";
import { ok, fail, ApiError } from "@/lib/server/api";

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUserFromRequest(req);
    if (!user) throw new ApiError(401, "UNAUTHORIZED", "Authentification requise.");
    return ok({ user });
  } catch (e) {
    return fail(e);
  }
}
