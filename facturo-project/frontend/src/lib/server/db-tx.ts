import { Prisma } from "@prisma/client";

export async function withSerializableRetry<T>(fn: () => Promise<T>, retries = 3): Promise<T> {
  let lastErr: unknown;
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (e: any) {
      const code = e?.code;
      const message = String(e?.message || "");
      const retryable = code === "P2034" || code === "40001" || code === "40P01" || /could not serialize|deadlock detected/i.test(message);
      if (retryable && i < retries - 1) {
        lastErr = e;
        continue;
      }
      throw e;
    }
  }
  throw lastErr;
}

export function isUniqueError(e: unknown) {
  return e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002";
}
