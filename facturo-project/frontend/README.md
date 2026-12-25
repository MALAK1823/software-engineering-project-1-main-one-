# Facturo — BK FIRE (Frontend / Full-stack Next.js App)

Internal BK FIRE application for managing clients, projects/situations, invoices, payments/advances, documents, and related operational workflows.

## Status
- **Production deployment: NOT authorized / NOT completed.**
- The app is being prepared for controlled internal testing.
- Business/legal/tax/RBAC rules marked provisional in code/docs remain **pending BK FIRE validation** and must not be treated as approved.

## Stack
- Next.js 14 (App Router) + React 18 + TypeScript
- PostgreSQL + Prisma
- DB-backed authentication (opaque server sessions, Argon2 password hashing)
- Zod validation, server-enforced RBAC, CSRF protection, login rate limiting

## Local setup (development)
1. Install dependencies (lockfile):
   ```bash
   npm ci
   ```
2. Create local env file from example:
   ```bash
   cp .env.example .env
   ```
3. Set required DB vars in `.env` (local PostgreSQL or approved dev DB):
   - `DATABASE_URL`
   - `DIRECT_URL`
4. Generate Prisma client / apply migrations (local/dev as appropriate):
   ```bash
   npm run db:generate
   npm run db:migrate   # development only (prisma migrate dev)
   ```
5. Start app:
   ```bash
   npm run dev
   ```

## Environment variables (names only)
See `.env.example`. Do not commit real secrets.

- `DATABASE_URL` (required): PostgreSQL connection string.
- `DIRECT_URL` (required): direct PostgreSQL connection string (Prisma schema requires it).
- `APP_URL` (optional, recommended in prod): canonical app origin for CSRF/origin checks.
- `AUTH_SECRET` (optional, currently unused by DB-backed session auth): reserved for future signing use.
- `BOOTSTRAP_ADMIN_EMAIL/NAME/PASSWORD` (one-time bootstrap command only): first admin creation; password min 12 chars.
- `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` (optional): shared login rate-limit store (recommended for multi-instance/shared deployments).

## Authentication & administrator bootstrap
- Authentication is real (DB-backed). No demo/fallback credentials are created by the app.
- First administrator is created **only** via the controlled CLI bootstrap:
  ```bash
  npm run bootstrap:admin
  ```
- Bootstrap requires explicit env vars (`DATABASE_URL`, `DIRECT_URL`, `BOOTSTRAP_ADMIN_EMAIL/NAME/PASSWORD`), uses Argon2, refuses if any user already exists, and runs in a transaction with PostgreSQL advisory lock.
- Ordinary seed is **settings-only** and does not create users:
  ```bash
  npm run db:seed
  ```
- See `docs/bootstrap-admin.md` for controlled bootstrap procedure.

## Development vs production database separation
- Development and production databases/branches must be separate.
- Never point development tooling at production.
- Production DB credentials must not be stored in committed files.
- Neon production remains untouched unless a separately authorized, controlled operation is performed.

## Migration commands
- Development (creates/applies dev migrations): `npm run db:migrate` (`prisma migrate dev`)
- Production/controlled deploy (apply existing migrations only): `npm run db:deploy` (`prisma migrate deploy`)
- Do not run migration commands against production without explicit authorization and preflight verification.

## Deployment prerequisites (not completed)
Before any production deployment:
- Confirm hosting/runtime and HTTPS configuration.
- Configure production secrets/env vars (no secrets in repo).
- Apply migrations to the approved production DB only (`db:deploy`).
- Run one-time admin bootstrap against approved production target only.
- Configure durable document storage (current local disk storage is not production-safe for serverless/multi-instance).
- Configure monitoring/logging/backups and admin recovery procedure.
- Obtain BK FIRE validation for provisional RBAC/business/tax/numbering rules.

## Current implementation limitations
- No self-service password reset flow (forgot-password page is informational only).
- Document storage is local filesystem (`storage/`) and not suitable for ephemeral/multi-instance production.
- Login rate-limit falls back to in-memory store when Upstash is not configured (single-instance only).
- Reminder/scheduler automation is not fully configured as a production job system.
- RBAC/business rules include provisional mappings pending BK FIRE validation.
- Production deployment and production DB bootstrap have not been executed.

## Scripts
- `npm run dev` / `npm run build` / `npm run start`
- `npm run lint` / `npm run typecheck`
- `npm run db:generate` / `npm run db:migrate` / `npm run db:deploy` / `npm run db:seed`
- `npm run bootstrap:admin`
