# Changelog

All notable changes to **VIVORA** are documented in this file.

## [7.2.0] - 2026-12-26

### Fixed
- **Recurring CI Asset Pipeline Failure (GitHub Actions run `51940795291`)**: Wired `sync:assets` deterministically ahead of `validate:assets` in `.github/workflows/ci.yml`, `package.json` (`build` & `prepare:assets`), and `vercel.json` (`buildCommand`) so `public/images/vivora_service_hair_spa.jpg`, `vivora_service_nail_studio.jpg`, and `vivora_service_yoga_wellness.jpg` are always restored from `src/assets/images/` before validation and Vite bundling.
- **Sandbox Ownership Spoofing Guard (`POST /api/demo/session`)**: Removed acceptance of client-supplied `workspaceId`; `demoWorkspaceId` is now strictly derived from the server-verified existing session or generated fresh with `crypto.randomUUID()`.
- **Global Mutable State Elimination**: Replaced process-global `scenarioOverrides`, `executionLogs`, `activeSyntheticDataset`, `syntheticGenerationLogs`, and `configByScope` with strictly workspace-scoped Maps cleared atomically on `POST /api/demo/reset`.

### Added
- **Real 12-Scenario Business Workflow Engine (`server/workflowEngine.ts`)**: Upgraded `/experience` from static stubs to real mutations for Scenarios `A–L` supporting full & step-by-step execution (`stepLimit`), generated record IDs, before/after state snapshots, audit events, financial reconciliation, policy snapshots, recovery instructions, and strict PayOS failure blocking (`A` & `C`).
- **Scoped 12 Simulation Adapters & Outbox (`server/simulationAdapters.ts`)**: Connected PayOS, SMTP, SMS, Push, Shipping, and Webhook delivery to scoped sandbox workflows with idempotency key deduplication and `GET /api/admin/simulations/outbox`. Strictly disabled in `official` mode (`SIMULATION_DISABLED_IN_OFFICIAL`).
- **35-Domain Configuration Center (`server/configCenter.ts`)**: Editable typed settings across all 35 domains (`PATCH /api/admin/config-center/domain/:domainKey`), draft/preview/publish/restore lifecycle, effective dates, branch override inheritance, immutable policy snapshots, inconsistent cancellation window guard (`INCONSISTENT_CANCELLATION_WINDOW`), and configurable tax disclaimer.
- **Pure 5-Language V7.2 Localization (`src/i18n/v72Strings.ts`)**: Full `vi-VN`, `en`, `zh-CN`, `ja-JP`, and `ko-KR` coverage for all 12 scenarios, 12 adapters, 35 config domains, statuses, and UI controls.
- **Playwright E2E Spec & V7.2 Tests**: Added `playwright.config.ts`, `tests/e2e/vivora-v72.spec.ts`, and 4 new automated unit tests in `tests/run_tests.ts`.
- **V7.2 Documentation Suite**: Added `V7.2_IMPLEMENTATION_REPORT.md`, `V7.2_BUSINESS_SCENARIO_MATRIX.md`, `V7.2_CONFIGURATION_MATRIX.md`, `V7.2_E2E_REPORT.md`, `V7.2_SECURITY_REPORT.md`, `V7.2_SERVICE_SETUP.md`, and `V7.2_GO_LIVE_CHECKLIST.md`.

### Known External Blockers
- No Git push / GitHub Actions remote execution token inside this sandbox (cannot run remote CI directly).
- No Vercel deployment token inside this sandbox (`https://vivora-asia.vercel.app/` not redeployed externally).
- Playwright browser binaries are not installed in this sandbox (`tests/e2e/vivora-v72.spec.ts` authored, execution `BLOCKED` locally).
- Live Supabase Demo/Official, Google OAuth, PayOS, SMTP, SMS, Gemini, and Sentry credentials not provisioned in this sandbox.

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
