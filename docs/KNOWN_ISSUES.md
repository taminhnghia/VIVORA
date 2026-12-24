# VIVORA — Known Issues & External Blockers (SMP 04)

1. **In-Memory Runtime Store:** Sandbox runs with isolated per-session in-memory datasets (`persistenceDriver: "sandbox_in_memory"`). Apply `supabase/migrations/001_initial_schema.sql`, `002_education_ecosystem.sql`, and `003_smp04_environments_and_commercial.sql` and attach `NEXT_PUBLIC_SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` for durable PostgreSQL persistence.
2. **Git / GitHub Push:** No remote git credentials or push token configured in this sandbox; changes remain in the local workspace only.
3. **Vercel Deployment:** No Vercel CLI token or project linkage is available here; production Vite + Express build is verified locally (`compile_applet` + `tsc --noEmit`).
4. **Live Payments / Notifications / ViecAI:** PayOS/VietQR webhooks (`FC13`), Email/SMS/Zalo outbound (`FC14`), and ViecAI external recruitment APIs remain disabled/configuration-required.
5. **Playwright E2E & Visual Screenshot Capture:** Automated logic/integration tests pass via `npx tsx tests/run_tests.ts`; headless browser screenshots/E2E are not executed in this sandbox because Playwright binaries are unavailable.
6. **Vite Config Warning:** Non-fatal `__dirname` warning in template `vite.config.ts` is left intact to preserve platform asset copying.
