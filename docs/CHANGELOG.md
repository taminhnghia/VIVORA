# VIVORA Changelog

## SMP 05 — Immersive Experience, GEO Intelligence, Data Universe V2 & Vercel Readiness
- Added Vercel serverless entry (`api/index.ts`) and updated `vercel.json` so `/api/*` bypasses SPA rewrites.
- Added `GET /api/ready` and `GET /api/db/status`, backed by `server/supabaseRepo.ts` (`@supabase/supabase-js`) with isolated demo/official credentials.
- Added `supabase/migrations/004_smp05_geo_media_community.sql` (PostGIS, Media Universe, Community Events, Private Skin Journal, Async Dataset Batches, AI Usage Logs, RLS).
- Added centralized Media Asset Management (`src/shared/mediaRegistry.ts`, `MediaUniversePanel.tsx`) tracking 6 actual verified assets separately from the 3,200 target.
- Added interactive MapLibre GL JS GEO Explorer (`GeoMapExplorer.tsx`, `src/shared/geoData.ts`) with 8 Vietnamese markets, price/regulated markers, radius slider, geolocation fallback, and demand heatmap API.
- Fixed Smart Booking V2.0 `availableToday` filtering (`computeRealAvailableSlots`) to verify active branch status, open/close hours, staff schedules, and active bookings.
- Upgraded `server/syntheticDataEngine.ts` with `presentation_demo` and `ultra` presets, async batch plan/cancel lifecycle, geo-tagged branches, and 5-language generated labels.
- Added Community & Wellness Events panel and consent-gated VIVORA Mirror & Skin Insight journal foundation inside `MyLifeView`.
- Extended automated verification suite from 22 to 27 passing tests.

## SMP 04 — 3-Environment Profiles, Feature Control Matrix & Test Data Control Center
- Server-enforced `APP_MODE=build|demo|official`, `FC01–FC16` Feature Control Engine, deterministic `small|standard|large` dataset generator, Official zero-transaction bootstrap, and migration `003`.
