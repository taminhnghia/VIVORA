# VIVORA Official Zero-Transaction Bootstrap Guide

Before switching production to `APP_MODE=official`:

1. Provision PostgreSQL/Supabase and run migrations in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_education_ecosystem.sql`
   - `supabase/migrations/003_smp04_environments_and_commercial.sql`
2. Set server environment variables (never expose secrets in `VITE_*` client vars):
   - `APP_MODE=official`
   - `DEMO_LOGIN_ENABLED=false`
   - `DEMO_RESET_ENABLED=false`
   - `TEST_DATA_SEED_ENABLED=false`
   - `SUBSCRIPTION_WALLS_ENABLED=true`
   - `OFFICIAL_COMMERCE_ACTIVATED=false` (enable only after payment verification)
   - `NEXT_PUBLIC_SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` / `DATABASE_URL`
3. Verify `GET /api/health` returns `appMode: "official"`, `demoLoginEnabled: false`, `testDataSeedEnabled: false`, and `persistenceDriver: "supabase_postgres_configured"`.
4. Confirm initial bootstrap (`createOfficialEmptyDataset()`) contains **0** sample organizations, customers, bookings, orders, loyalty transactions, credentials, and referrals, with all feature flags disabled until explicitly approved.
5. Verify `/api/testdata/*` returns `403 TEST_DATA_DISABLED_IN_ENV`.
