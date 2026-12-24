# VIVORA Database Persistence & Supabase Repository

- **Repository Module**: `server/supabaseRepo.ts` using `@supabase/supabase-js`.
- **Environment Isolation**: Separate slots for `DEMO_SUPABASE_URL` / `DEMO_SUPABASE_SERVICE_ROLE_KEY` and `OFFICIAL_SUPABASE_URL` / `OFFICIAL_SUPABASE_SERVICE_ROLE_KEY` (with shared fallback when explicitly provided).
- **Migrations**:
  1. `supabase/migrations/001_initial_schema.sql`
  2. `supabase/migrations/002_education_ecosystem.sql`
  3. `supabase/migrations/003_smp04_environments_and_commercial.sql`
  4. `supabase/migrations/004_smp05_geo_media_community.sql` (PostGIS, Media Universe, Community Events, Private Skin Journal, Async Dataset Batches, AI Usage Logs, RLS policies).
- **Official Protection**: `GET /api/ready` calls `validateOfficialReadiness()` and returns HTTP `503` if `APP_MODE=official` is missing Supabase credentials or has demo/seed flags enabled.
- **Current Sandbox State**: `sandbox_in_memory` driver active until external Supabase credentials are attached.
