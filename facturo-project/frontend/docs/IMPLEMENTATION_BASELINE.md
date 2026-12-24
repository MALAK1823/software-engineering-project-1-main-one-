# Facturo — Implementation Baseline & Phased Checklist

## Baseline (inspected 2026-04-11)

### Design reference (visual source of truth — confirmed)
- `C:\Users\hibar\Downloads\Telegram Desktop\taliyaaa.html` (455,157 bytes, 2026-12-12)
- Title: `Facturo - BK FIRE` (fr). Single-file reference containing layout/CSS/JS/demo data.
- Rule: preserve visual identity/layout/components exactly; do not modify this file.

### Existing implementation (preserve/extend)
- `facturo-app/` — Next.js 14.2.5, React 18, TypeScript, Tailwind config present, actual styling in `src/app/facturo.css` (+ `globals.css`).
- Routes (31): landing, login, forgot-password, dashboard, clients/list+detail, projects/list+detail, progress, situations, advances, invoices/list+new+detail, payments/list+new, credits, documents, validation/list+history+rejected, relances, finance, reports, notifications, audit, users/list+new, roles, settings, profile.
- Shared UI: `AppShell`, `nav`, `Logo/Icon/Bits/Modal`; demo store `src/lib/store.tsx`; mock data `src/data/demo.ts`; print helper.
- Current state: **frontend prototype only** (localStorage demo auth/data). No DB/API/real auth/RBAC/file storage/audit persistence/tests.

### Canonical product docs
- `facturo-project/docs/` (vision/scope/stakeholders/FR-01..15/traceability/validation record/US-001..045/AC/prioritization/BR/permission matrix/DoD/product acceptance/MVP scope + BK FIRE validation questionnaire).
- Unresolved business rules (keep configurable, do not invent): advance recovery formula, numbering format/scope/timing/cancel-void, taxes/stamp/retention/legal mentions, approval authorities/SoD, Fatora continuity, notification channels, backup/hosting/retention.

### Environment
- Node v26.13.0, npm 11.20.0.
- PostgreSQL 17 installed locally (`psql`/`pg_ctl`/`postgres` available). Docker not available.
- Git: `main`, clean tracked state before this work; untracked `docs/` and `facturo-app/` (protected, do not commit/push).

## Approved technical direction
- Keep frontend+backend in `facturo-app` (Next.js route handlers + server services).
- PostgreSQL + Prisma ORM/migrations. Local Postgres dev setup (`.env` / `.env.example`, no secrets committed).
- Secure auth (Argon2id password hashes) + backend-enforced RBAC.
- Reuse existing CSS/design system; no redesign.

## Phased checklist

### Phase 1 — Foundation (DONE - baseline)
- [x] Prisma schema + initial migration SQL + DB client (`prisma/schema.prisma`, `prisma/migrations/20260411180000_init/`)
- [x] `.env.example` + DB setup docs (`docs/DB_SETUP.md`)
- [x] Password hashing (Argon2id) + auth/session utilities
- [x] Login/logout/me API route handlers (`/api/auth/login|logout|me`)
- [x] RBAC permission helpers + server-side enforcement utilities (`src/lib/server/rbac.ts`)
- [x] Request validation + common API error handling (Zod + `ApiError`)
- [x] Seed/bootstrap admin/dev data script (`prisma/seed.ts`)
- [x] Middleware route protection (cookie/JWT presence check; server handlers do full checks)
- [x] Login page wired to real API; store hydrate checks real session (demo local fallback only when API unavailable)
- [x] Existing UI preserved (no visual redesign)
- [ ] Run migration on a real local Postgres DB (blocked in this environment: postgres superuser password unknown; migration SQL is ready)

### Phase 2 — Core business entities
- [ ] Customers CRUD API + DB persistence
- [ ] Projects/contracts CRUD + customer association
- [ ] Work statements/progress
- [ ] Advances (record/associate/track recovered+remaining; configurable recovery rule)
- [ ] Frontend wiring for above

### Phase 3 — Invoice lifecycle
- [ ] Invoice drafts/save/resume
- [ ] Progressive/final invoices + calculations (configurable unresolved rules)
- [ ] Numbering config (no invented official rule)
- [ ] Approval workflow transitions + traceability
- [ ] PDF generation/printing
- [ ] Credit notes/corrections

### Phase 4 — Financial operations
- [ ] Payments (external) + invoice association
- [ ] Outstanding balances/advance recovery
- [ ] Dashboard from real DB records
- [ ] Reports

### Phase 5 — Supporting capabilities
- [ ] Document upload/storage + permissions
- [ ] Audit traceability persistence
- [ ] Notifications/reminders (MVP-specified)
- [ ] Search
- [ ] User/role management

### Phase 6 — Integration & quality
- [ ] Full frontend/backend integration
- [ ] Automated tests (critical business logic)
- [ ] Permission/business-calculation verification
- [ ] Build/lint/typecheck pass
- [ ] Visual comparison vs `taliyaaa.html`

## Design comparison process (per page)
- Compare layout/spacing/colors/type/components/icons/responsive behavior against matching HTML section.
- Add loading/empty/error/success/forbidden states in same visual language.
- Record remaining visual diffs.
