# VIVORA — Known Issues & External Blockers (SMP 05)

1. **In-Memory Runtime Store**: Until `SUPABASE_URL` / `OFFICIAL_SUPABASE_URL` and service role keys are configured, runtime uses explicit `sandbox_in_memory` fallback (`GET /api/db/status`).
2. **Ultra Dataset Execution**: `ultra` preset (1M+ rows) queues via async batch planner; actual 1M+ row persistence requires attached PostgreSQL/Supabase.
3. **Media Universe Scale**: 6 actual verified assets imported on disk vs 3,200 expansion target.
4. **Partial Localization**: Newly added SMP 05 secondary UI panel headers (`GeoMapExplorer`, `MediaUniversePanel`, `MirrorSkinPanel`, `CommunityEventsPanel`) still contain English utility labels slated for extraction into `src/i18n/`.
5. **External Credentials**: No GitHub push token, Vercel CLI token, PayOS/VietQR merchant keys, Google Maps/Mapbox tokens, Email/SMS/Zalo providers, or ViecAI API key configured in this sandbox.
6. **Playwright / Lighthouse**: Browser binaries unavailable in this sandbox; automated E2E screenshots and p75 Web Vitals remain to be captured in CI/staging.
