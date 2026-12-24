# Facturo — Database Setup (local development)

## Prerequisites
- PostgreSQL 17 installed locally (detected: `psql` 17.11, Windows service `postgresql-x64-17` running). Docker is not available on this machine.

## 1) Create database and user (psql as postgres superuser)
```sql
CREATE USER facturo WITH PASSWORD 'change-me';
CREATE DATABASE facturo OWNER facturo;
GRANT ALL PRIVILEGES ON DATABASE facturo TO facturo;
```

PowerShell example:
```powershell
psql -U postgres -h localhost -c "CREATE USER facturo WITH PASSWORD 'change-me';"
psql -U postgres -h localhost -c "CREATE DATABASE facturo OWNER facturo;"
```

## 2) Configure environment
Copy `.env.example` to `.env` and set real values:
```env
DATABASE_URL="postgresql://facturo:change-me@localhost:5432/facturo?schema=public"
AUTH_SECRET="replace-with-a-long-random-secret-at-least-32-chars"
```
Never commit `.env` or credentials.

## 3) Apply migrations and seed
```powershell
cd facturo-app
npm install
npx prisma generate
npx prisma migrate deploy
npm run db:seed
```

## 4) Run
```powershell
npm run dev
```
Open http://localhost:3000

## Seeded development accounts (password = `BOOTSTRAP_ADMIN_PASSWORD` from .env)
- admin@bkfire.dz (Administrateur)
- responsable@bkfire.dz (Responsable)
- preparateur@bkfire.dz (Préparateur)
- validateur@bkfire.dz (Validateur)
- chantier@bkfire.dz (Chargé de chantier)

Change all seeded passwords before any real use.

## Notes
- Migration baseline: `prisma/migrations/20260411180000_init/`.
- Business-rule-sensitive defaults (numbering/tax/stamp/retention/advance recovery) are stored as configurable settings; no legal/financial defaults are invented.
- If you need a fresh local DB: drop/recreate `facturo` DB, then rerun `migrate deploy` + `db:seed`.
