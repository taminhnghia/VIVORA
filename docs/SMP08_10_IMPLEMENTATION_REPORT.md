# VIVORA — SMP 08 + 09 + 10 (V6.0) Implementation & Readiness Report

This report records exact, verified engineering status for VIVORA V6.0. No live external deployments, live PostgreSQL executions, unverified media counts, or placeholder integrations are claimed as complete.

## 1. Source Audit Findings Fixed
- **Unsupported PostgreSQL DDL (`004`, `005`)**: Removed invalid `CREATE POLICY IF NOT EXISTS` statements and converted all policies across `001–006` to repeatable `DROP POLICY IF EXISTS ...; CREATE POLICY ...` (with explicit `WITH CHECK` on `FOR ALL` owner policies).
- **Foreign Key Type Mismatches (`004`, `005`)**: Changed `organization_id TEXT REFERENCES organizations(id)` to `UUID` on `media_assets`, `community_events`, `booking_waitlist`, and `rfq_requests` to match `organizations.id UUID` in `001`.
- **Broken Appointment Index (`005`)**: Removed non-existent `appointments (professional_id, date, time_slot)` index; replaced with `idx_appointments_prof_starts` alongside `001`'s `btree_gist` range exclusion constraint (`no_double_booking`).
- **Process-Memory Operational Stores (`server/v5Routes.ts`)**: Replaced module-level `skinJournalStore`, `waitlistStore`, `rfqStore`, and `processedPayosWebhooks` with durable repository interface `server/v5Repo.ts` (`createSupabaseV5Repository` + `createV5Repository` which **fails closed** in `official` mode with `OFFICIAL_DATABASE_REQUIRED`).
- **PayOS Signature Algorithm (`server/v5Routes.ts`)**: Replaced `JSON.stringify(req.body.data)` signing with the official PayOS canonical sorted query-string algorithm (`canonicalizePayosData`, `signPayosData`, `verifyPayosSignature` using constant-time HMAC-SHA256), server-generated `orderCode`, expected-amount validation, atomic state transitions (`ALLOWED_PAYOS_TRANSITIONS`), and append-only `payment_audit_logs`.
- **CI Lockfile Mismatch (`.github/workflows/ci.yml`)**: Repository uses `bun.lock` (no `package-lock.json`); updated CI to use `oven-sh/setup-bun@v2` + `bun install --frozen-lockfile`.

## 2. Actual Changed / Added Files
- `supabase/migrations/001_initial_schema.sql` — idempotent `no_double_booking` constraint & RLS policies.
- `supabase/migrations/002_education_ecosystem.sql` — repeatable RLS policies.
- `supabase/migrations/003_smp04_environments_and_commercial.sql` — repeatable RLS policy.
- `supabase/migrations/004_smp05_geo_media_community.sql` — fixed UUID FKs & `DROP POLICY IF EXISTS`.
- `supabase/migrations/005_smp06_07_v5_persistence.sql` — fixed UUID FKs, broken index, repeatable RLS, tenant-scoped `rfq_requests` policies.
- `supabase/migrations/006_smp08_10_v6_repairs.sql` — Smart Booking 4.0 room/equipment GIST exclusion constraints & `booking_holds`, PayOS audit logs & columns, `notification_outbox`, `organization_invitations`, `data_universe_jobs`.
- `server/supabaseRepo.ts` — added `006` to `EXPECTED_MIGRATIONS` and exported `validateMigrationSql()`.
- `server/v5Repo.ts` — NEW durable Supabase repository + isolated non-Official sandbox repo.
- `server/v5Routes.ts` — refactored to `V5Repository`, official PayOS canonical HMAC engine + `create-link` + ownership-checked lookup, hardened RFC 5545 `.ics` export (`VTIMEZONE`, `DTSTAMP`, `TZID`, escaping), and `notification_outbox` endpoints.
- `server/engines.ts` — added Smart Booking 4.0 `toEpochRange`, `rangesOverlap`, and `hasBookingConflictV4` (staff, room, equipment, and unexpired hold overlap checks).
- `server.ts` — passes `supabaseRepo.client` into `registerV5Routes`.
- `.github/workflows/ci.yml` — aligned with `bun.lock`.
- `tests/run_tests.ts` — expanded to 35 tests covering SQL migration validation, fail-closed Official repository, PayOS canonical signature & transitions, Smart Booking 4.0 range/resource/hold overlaps, RFC 5545 `.ics`, and cross-tenant isolation.

## 3. Feature Readiness Matrix
| Area | Status | Notes |
| --- | --- | --- |
| PostgreSQL Migrations `001–006` | **Tested (Static)** | Passes static DDL/FK/column validator; live PostgreSQL apply **Blocked** (no Supabase DB attached). |
| Strict Demo/Official DB Isolation | **Tested** | Rejects shared fallback & identical URLs; fails closed in Official mode. |
| V5/V6 Persistence Layer (`v5Repo.ts`) | **Implemented / Tested (Contract)** | Real Supabase queries implemented; live persistence **Blocked** pending `DEMO_SUPABASE_*` / `OFFICIAL_SUPABASE_*`. |
| PayOS Canonical Engine & Webhook | **Tested (Algorithm) / Disabled Live** | Official sorted query-string HMAC-SHA256, amount/state guards, audit log ready; live checkout returns `503 PAYMENT_PROVIDER_NOT_CONFIGURED`. |
| Smart Booking 4.0 Conflict & `.ics` | **Tested** | Staff/room/equipment/unexpired hold range overlaps + RFC 5545 `VTIMEZONE`/`DTSTAMP`/escaping verified. |
| Notification Outbox | **Implemented / Suppressed in Demo** | External channels (`email`, `sms`, `zalo`) marked `suppressed_demo` outside Official; no live provider keys configured. |
| Media Universe Assets | **Blocked (Scale)** | **6 unique verified JPEGs** on disk in `/public/images/` (vs 100 initial / 3,200 full target). No duplicate/fake URLs counted. |
| 5-Language Localization | **Tested (V5 & Core Parity)** | Core dictionaries + `V5_STRINGS` pass 100% key parity across `vi-VN`, `en`, `zh-CN`, `ja-JP`, `ko-KR`. |
| CI Quality Gates (`bun.lock`) | **Implemented** | Fixed lockfile mismatch; GitHub Actions execution pending push to `taminhnghia/VIVORA`. |
| Playwright / Lighthouse / Live Vercel | **Blocked** | No browser binaries, GitHub push token, or Vercel CLI token in sandbox. |
| Official Commercial Launch | **Blocked** | Requires live isolated Supabase projects, migrations `001–006` applied, PayOS merchant activation, outbound notification keys, and staging E2E verification. |

## 4. Required Environment Variables
- `APP_MODE` (`build` | `demo` | `official`)
- `DEMO_SUPABASE_URL`, `DEMO_SUPABASE_SERVICE_ROLE_KEY` (Demo/Build only)
- `OFFICIAL_SUPABASE_URL`, `OFFICIAL_SUPABASE_SERVICE_ROLE_KEY` (Official only — must differ from Demo)
- `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY` (Optional; fails closed when unset)
- `GEMINI_API_KEY` (Optional; server-side AI Concierge)
- `VITE_MAP_TILE_URL`, `MAP_TILE_URL` (Optional; commercial map tiles)
