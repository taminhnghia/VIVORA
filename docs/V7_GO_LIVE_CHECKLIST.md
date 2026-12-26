# VIVORA V7.0 — Go-Live Checklist

## Pre-Deployment Quality Gates
- [x] `bun install --frozen-lockfile` passes
- [x] `bun run validate:assets` passes (12 canonical assets, SHA-256 verified, Linux case-sensitive)
- [x] `bun run lint` (`tsc --noEmit`) passes with 0 errors
- [x] `bun run test` passes (**43/43**)
- [x] `bun run build` passes
- [x] `bun run test:bundle` passes (`api/index.ts` ESM bundle)

## External Setup Required Before Official Go-Live
- [ ] Push V7.0 changes to `https://github.com/taminhnghia/VIVORA.git` and confirm GitHub Actions CI passes
- [ ] Provision separate `DEMO_SUPABASE_*` and `OFFICIAL_SUPABASE_*` projects and execute migrations `001–006`
- [ ] Migrate remaining in-memory core maps (`sessions`, `officialAccounts`, `demoDatasets`) in `server.ts` onto Supabase Auth + PostgreSQL
- [ ] Configure `GOOGLE_CLIENT_ID`, `VITE_GOOGLE_CLIENT_ID`
- [ ] Configure `PAYOS_*` credentials and test live-like sandbox webhook reconciliation
- [ ] Configure `SMTP_*`, `GEMINI_API_KEY`, `VITE_MAP_TILE_URL`, `SENTRY_DSN`
- [ ] Run Playwright E2E, responsive (mobile/tablet/desktop), and WCAG 2.2 AA audits in CI or staging
- [ ] Complete compliance review for personal health/wellness data & regulated clinical services
- [ ] Verify Vercel production deploy at `https://vivora-asia.vercel.app/` (check `/api/health`, `/manifest.json`, `/sw.js`, `/images/vivora_service_hair_spa.jpg`, OG preview thumbnail)
- [ ] Flip `APP_MODE=official`, `DEMO_LOGIN_ENABLED=false`, `DEMO_RESET_ENABLED=false`, `TEST_DATA_SEED_ENABLED=false`, and (only after sign-off) `OFFICIAL_COMMERCE_ACTIVATED=true`
