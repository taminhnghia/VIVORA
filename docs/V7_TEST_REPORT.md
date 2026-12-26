# VIVORA V7.0 — Test Report

## Executed Commands & Real Results

| Gate | Command | Result |
| --- | --- | --- |
| Frozen Dependency Install | `bun install --frozen-lockfile` | PASS (`278 installs across 392 packages, 19ms`) |
| Asset Integrity & Linux Case Check | `bun run validate:assets` | PASS (`12 canonical assets verified, 18 unique code references valid, 0 restored`) |
| TypeScript Strict Check | `bun run lint` (`tsc --noEmit`) | PASS (after typing `officialBlockers: string[]` in `server/integrationReadiness.ts`) |
| Automated Test Suite | `bun run test` | PASS (**43 / 43 tests passed**) |
| Production Vite Build | `bun run build` | PASS |
| Serverless API Bundle Check | `bun run test:bundle` | PASS (`393.4 KB` ESM bundle) |

## Test Coverage Summary (43 Tests)
- 5-language key parity: `DICTIONARIES`, `V5_STRINGS`, `AUTH_ONE_TAP_STRINGS`, `SHARE_STRINGS`, `V7_STRINGS`.
- Security & Auth: `scrypt` password hashing, `resolveSupabaseConfig` strict Demo/Official isolation, fail-closed `createV5Repository('official', null)`, Integration Readiness secret-redaction check.
- Asset Integrity: 12 verified assets, `sourcePath` existence, `public/` existence, binary SHA-256 parity with registry, zero duplicates, code reference scan.
- Booking Engines: Smart Booking V2.0 branch hours & regulated lock, Booking 4.0 room/equipment/staff/hold overlaps & RFC 5545 `.ics` export, **Booking 5.0** multi-service duration/integer VND, prep & cleanup buffers, staff breaks, holidays, group capacity, waitlist eligibility, recurring dates, refund tiers.
- Payments & Commerce: Integer VND promotion math, regulated block, append-only loyalty ledger idempotency, PayOS canonical sorted HMAC-SHA256 verification.
- Governance, PWA & SEO: `vivora@7.0.0` alignment with `bun.lock`, compliant manifest (`id`, `scope`, `short_name <= 12`, `192/512/maskable`, PNG `apple-touch-icon`), safe `sw.js` cache exclusions, Schema.org `WebApplication` JSON-LD, `robots.txt`, `sitemap.xml`.
- Migrations: Static PostgreSQL validation for `001–006`.

## Tests Not Executed in Sandbox (Honestly Marked)
- **Live PostgreSQL Migration Execution**: Blocked — no live `DEMO_SUPABASE_*` or `OFFICIAL_SUPABASE_*` database credentials in sandbox.
- **Live PayOS / Google OAuth E2E Callbacks**: Blocked — external provider credentials not configured.
- **Browser Playwright E2E / Visual / WCAG Audit**: Blocked — Playwright browser binaries not installed in sandbox.
