import { z } from "zod";

export const BOOTSTRAP_ADMIN_ENV = {
  email: "BOOTSTRAP_ADMIN_EMAIL",
  name: "BOOTSTRAP_ADMIN_NAME",
  password: "BOOTSTRAP_ADMIN_PASSWORD",
} as const;

export const ADMIN_PASSWORD_MIN_LENGTH = 12;

const schema = z.object({
  email: z.string().trim().email().transform((v) => v.toLowerCase()),
  name: z.string().trim().min(2).max(120),
  password: z.string().min(ADMIN_PASSWORD_MIN_LENGTH).max(200),
});

export type BootstrapAdminInput = z.infer<typeof schema>;

export type BootstrapAdminEnv = Partial<Record<string, string | undefined>>;

export function readBootstrapAdminInput(envSource: BootstrapAdminEnv): BootstrapAdminInput {
  const raw = {
    email: envSource[BOOTSTRAP_ADMIN_ENV.email],
    name: envSource[BOOTSTRAP_ADMIN_ENV.name],
    password: envSource[BOOTSTRAP_ADMIN_ENV.password],
  };

  const missing = (Object.keys(BOOTSTRAP_ADMIN_ENV) as Array<keyof typeof BOOTSTRAP_ADMIN_ENV>)
    .filter((k) => {
      const v = raw[k];
      return typeof v !== "string" || v.trim() === "";
    })
    .map((k) => BOOTSTRAP_ADMIN_ENV[k]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required bootstrap environment variable(s): ${missing.join(", ")}. ` +
      "Set explicit admin credentials in the environment for this one-time bootstrap only.",
    );
  }

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => {
      if (i.path[0] === "email") return "BOOTSTRAP_ADMIN_EMAIL must be a valid email address";
      if (i.path[0] === "name") return "BOOTSTRAP_ADMIN_NAME must be 2-120 characters";
      if (i.path[0] === "password") return `BOOTSTRAP_ADMIN_PASSWORD must be at least ${ADMIN_PASSWORD_MIN_LENGTH} characters`;
      return "Invalid bootstrap input";
    });
    // Never include secret values in validation errors.
    throw new Error(`Invalid bootstrap admin input: ${issues.join("; ")}`);
  }

  return parsed.data;
}

export function assertNoExistingUsers(userCount: number): void {
  if (!Number.isInteger(userCount) || userCount < 0) {
    throw new Error("Invalid user count while checking bootstrap precondition.");
  }
  if (userCount > 0) {
    throw new Error(
      "Bootstrap refused: at least one user already exists. " +
      "The first-admin bootstrap can only be used on an empty user table.",
    );
  }
}

export const ADMIN_BOOTSTRAP_ADVISORY_LOCK_KEY_1 = 704321;
export const ADMIN_BOOTSTRAP_ADVISORY_LOCK_KEY_2 = 19001;
