# First Administrator Bootstrap (Controlled)

This project provides a **one-time, CLI-only** first-administrator bootstrap for an empty Facturo database.

## What it does

- Creates **exactly one** administrator user (`role=adm`, `status=active`).
- Requires explicit admin credentials via environment variables.
- Hashes the password with the existing Argon2 implementation.
- Refuses to run if **any user already exists**.
- Uses a PostgreSQL transaction + advisory lock to prevent concurrent double-bootstrap.
- Creates **no demo users** and makes no business-rule/RBAC changes.

## Strict target restriction (fail-closed)

The bootstrap CLI refuses to run unless `DATABASE_URL` and `DIRECT_URL` both match the approved Neon **development** target allowlist:

- Project: `shiny-star-39753046`
- Branch: `br-old-dust-bhxpwb5g` (development)
- `DATABASE_URL` host: `ep-plain-fog-bhgk6zqo-pooler.c-10.eu-central-1.aws.neon.tech`
- `DIRECT_URL` host: `ep-plain-fog-bhgk6zqo.c-10.eu-central-1.aws.neon.tech`
- Database name: `neondb`
- SSL: explicit `sslmode=require` (or `verify-ca`/`verify-full`)

Rejected: missing vars, malformed URLs, localhost, production/unknown hosts, wrong DB name, missing/unsafe SSL config. Validation happens before Prisma client initialization and before any DB connection. Errors never print connection strings or credentials.

## Required environment variables (for the bootstrap command only)

Set these explicitly in the shell/process environment for the command:

- `DATABASE_URL` (approved Neon development pooled endpoint; **verify target before running**)
- `DIRECT_URL` (approved Neon development direct endpoint required by Prisma schema)
- `BOOTSTRAP_ADMIN_EMAIL`
- `BOOTSTRAP_ADMIN_NAME`
- `BOOTSTRAP_ADMIN_PASSWORD` (minimum 12 characters)

Do not store real bootstrap passwords in committed files. Do not print secrets.

## Invoke (explicit, controlled)

From `facturo-project/frontend/` in an isolated PowerShell process:

```powershell
# Load ONLY development DB vars (no .env, no .env.local, no .env.neon.local)
Get-Content .env.neon.development.local | ForEach-Object {
  if ($_ -match '^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$') {
    $name=$Matches[1]; $value=$Matches[2].Trim().Trim('"').Trim("'")
    if ($name -in @('DATABASE_URL','DIRECT_URL')) { Set-Item -Path "Env:$name" -Value $value }
  }
}

$env:BOOTSTRAP_ADMIN_EMAIL = (Read-Host "BOOTSTRAP_ADMIN_EMAIL")
$env:BOOTSTRAP_ADMIN_NAME  = (Read-Host "BOOTSTRAP_ADMIN_NAME")
$sec = Read-Host "BOOTSTRAP_ADMIN_PASSWORD (hidden, min 12)" -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec)
try { $env:BOOTSTRAP_ADMIN_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }

npm run bootstrap:admin

Remove-Item Env:BOOTSTRAP_ADMIN_PASSWORD,Env:BOOTSTRAP_ADMIN_EMAIL,Env:BOOTSTRAP_ADMIN_NAME,Env:DATABASE_URL,Env:DIRECT_URL -ErrorAction SilentlyContinue
```

Never point this command at production. Do not use local PostgreSQL for this bootstrap.

## Why it can only be used once

The command checks the user table inside a transaction protected by a PostgreSQL advisory lock. If any user exists, it exits with an error and creates nothing. This prevents accidental duplicate admin creation and concurrent races.

## Safe recovery if admin access is lost

- Do **not** rerun bootstrap on a non-empty database (it will refuse).
- Preferred: have an existing active admin reset access through an approved controlled procedure.
- If no admin access exists, use a controlled, audited DB/operator procedure approved by BK FIRE/security owner (e.g., temporary password reset for a specific existing admin user) and rotate credentials immediately after recovery.
- Do not use demo seed or hardcoded credentials for recovery.

## Production safety

- Never run against production by accident.
- Bootstrap CLI has a hard allowlist for the Neon development endpoint only.
- Before running, verify the target host/database/branch name without printing credentials.
- Use a separate shell/process; do not copy production credentials into local `.env` files.
- Keep production empty/untouched unless there is an explicit, approved release plan.

## Seed behavior (separated and safe)

`npm run db:seed` / `prisma db seed` is **settings-only**:
- Seeds safe default application settings (`AppSetting`) only.
- Does **not** create or update administrator accounts.
- Does **not** create demo users.
- Refuses if user-provisioning env vars are present (`BOOTSTRAP_ADMIN_*`, `SEED_DEMO_USERS`, `SEED_DEMO_PASSWORD`) and directs operators to `npm run bootstrap:admin`.

There is no ordinary seed path for demo/user provisioning.
