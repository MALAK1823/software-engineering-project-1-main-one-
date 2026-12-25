export const BOOTSTRAP_ALLOWED_TARGET = {
  projectId: "shiny-star-39753046",
  branchId: "br-old-dust-bhxpwb5g",
  database: "neondb",
  pooledHost: "ep-plain-fog-bhgk6zqo-pooler.c-10.eu-central-1.aws.neon.tech",
  directHost: "ep-plain-fog-bhgk6zqo.c-10.eu-central-1.aws.neon.tech",
} as const;

type DbUrlKind = "DATABASE_URL" | "DIRECT_URL";

const ALLOWED_SSLMODES = new Set(["require", "verify-ca", "verify-full"]);

function safeParseUrl(value: string): URL | null {
  try {
    return new URL(value);
  } catch {
    return null;
  }
}

export function validateBootstrapDatabaseUrl(name: DbUrlKind, value: string | undefined): void {
  if (!value || value.trim() === "") {
    throw new Error(`Missing required environment variable: ${name}.`);
  }

  const url = safeParseUrl(value);
  if (!url) {
    throw new Error(`${name} is not a valid URL.`);
  }

  if (url.protocol !== "postgresql:" && url.protocol !== "postgres:") {
    throw new Error(`${name} must use the postgresql:// scheme.`);
  }

  const hostname = url.hostname.toLowerCase();
  if (hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1") {
    throw new Error(`${name} points to a local database host, which is not allowed for bootstrap.`);
  }

  const expectedHost =
    name === "DATABASE_URL" ? BOOTSTRAP_ALLOWED_TARGET.pooledHost : BOOTSTRAP_ALLOWED_TARGET.directHost;
  if (hostname !== expectedHost) {
    throw new Error(`${name} host is not the allowed Neon development endpoint for bootstrap.`);
  }

  const dbName = url.pathname.replace(/^\//, "");
  if (dbName !== BOOTSTRAP_ALLOWED_TARGET.database) {
    throw new Error(`${name} must target the approved development database name.`);
  }

  const sslmode = (url.searchParams.get("sslmode") || "").toLowerCase();
  if (!sslmode) {
    throw new Error(`${name} must include an explicit SSL configuration (sslmode).`);
  }
  if (!ALLOWED_SSLMODES.has(sslmode)) {
    throw new Error(`${name} SSL configuration is not allowed for bootstrap.`);
  }
}

export function validateBootstrapTargetEnv(env: Record<string, string | undefined>): void {
  const missing: string[] = [];
  if (!env.DATABASE_URL || env.DATABASE_URL.trim() === "") missing.push("DATABASE_URL");
  if (!env.DIRECT_URL || env.DIRECT_URL.trim() === "") missing.push("DIRECT_URL");
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variable(s): ${missing.join(", ")}. ` +
      "Both DATABASE_URL and DIRECT_URL are required by the Prisma schema for bootstrap.",
    );
  }

  // Validate independently (each URL checked against its own allowlisted endpoint).
  validateBootstrapDatabaseUrl("DATABASE_URL", env.DATABASE_URL);
  validateBootstrapDatabaseUrl("DIRECT_URL", env.DIRECT_URL);
}
