# Changelog

All notable changes to **VIVORA** are documented in this file.

## [7.0.0] - 2026-12-26

### Fixed
- **P0 CI Asset Failure (`public/images/vivora_service_hair_spa.jpg`)**: Synchronized canonical source-to-public media registry mapping all 12 curated assets in `src/assets/images/` to `public/images/` with real SHA-256 verification and case-sensitive Linux path checks (`scripts/sync-media-assets.ts`).
- **Service Worker & PWA Compliance**: Hardened `public/sw.js` cache exclusions for health, wellness, booking, order, payment, auth, and admin routes. Generated crisp PNG icons (`pwa-192x192.png`, `pwa-512x512.png`, `pwa-maskable-512x512.png`, `apple-touch-icon.png`) and split `any` vs `maskable` purposes in `public/manifest.json`.
- **Safe Error Handling & Correlation IDs**: Added `X-Correlation-Id` response headers and safe error envelopes on `/api/*` so raw production exception stack messages are never leaked to clients.

### Added
- **Version Governance**: Renamed package `react-example` → `vivora` (`7.0.0`), centralized `src/shared/version.ts`, pinned `bun-version: 1.4.5` and `node-version: 22` in `.github/workflows/ci.yml`.
- **Smart Booking 5.0 Engine (`server/engines.ts`)**: Multi-service totals (integer VND), prep & cleanup buffers, staff breaks, branch holidays, group session capacity, waitlist evaluation, recurring date expansion, cancellation/refund policy calculation, and timezone offset conflict guards.
- **Admin Integration Readiness Center (`server/integrationReadiness.ts`)**: Safe read-only status & connectivity probe endpoints (`GET /api/admin/integrations`, `POST /api/admin/integrations/:id/test`) covering 9 providers without ever exposing secret values.
- **Social Share QR & SEO**: Added real ISO/IEC 18004 QR code preview inside `SocialShareModal`, expanded shareable entity kinds (`service`, `product`, `provider`, `course`, `event`, `promotion`, `article`), added Schema.org `WebApplication` JSON-LD, updated `robots.txt` and `sitemap.xml`.
- **PWA Install & Offline Controls**: Added `src/components/PwaControls.tsx` with `beforeinstallprompt` handling, iOS Safari guided sheet, and non-intrusive offline status indicator.
- **Reduced Motion Support**: Added `@media (prefers-reduced-motion: reduce)` rule in `src/index.css`.
- **V7.0 Documentation Suite**: `docs/V7_IMPLEMENTATION_REPORT.md`, `docs/V7_TEST_REPORT.md`, `docs/V7_SECURITY_REVIEW.md`, `docs/V7_FEATURE_MATRIX.md`, `docs/V7_SERVICE_SETUP.md`, and `docs/V7_GO_LIVE_CHECKLIST.md`.

### Known External Blockers
- Live Supabase Demo/Official provisioning and live migration execution (`001–006`).
- Live Google OAuth (`GOOGLE_CLIENT_ID`), PayOS (`PAYOS_*`), SMTP, Sentry credentials.
- Media scale expansion beyond 12 verified assets toward commercial targets.
- GitHub Actions push & Vercel redeploy (`https://vivora-asia.vercel.app/`).

## [6.0.0] - Earlier SMP 08–10 Milestone
- PostgreSQL migrations `001–006` repaired and statically validated.
- Fail-closed `V5Repository` in `official` mode.
- PayOS canonical sorted HMAC-SHA256 verification and RFC 5545 `.ics` export.
- Smart Booking 4.0 true timestamp-range, room, equipment, and unexpired hold engine.
- 1-Tap Google ID onboarding route and dynamic CSS motion tokens.
