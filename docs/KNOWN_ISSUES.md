# VIVORA SMP 02 — Known Issues & External Blockers

1. **In-Memory Runtime Store:** Sandbox runs with isolated per-session in-memory datasets; server restarts reset runtime edits. Apply `supabase/migrations/001_initial_schema.sql` and `002_education_ecosystem.sql` to a live Supabase/PostgreSQL instance for durable persistence.
2. **Git / GitHub Push:** No remote git credentials or push token configured in this environment. Changes live in the local workspace only.
3. **Vercel Deployment:** No Vercel CLI token or project linkage available in this sandbox; production Node/Express build (`vite build` + `tsx server.ts`) is verified locally.
4. **Live Payments / Notifications / ViecAI:** PayOS, VietQR webhooks, email/SMS delivery, and ViecAI external recruitment APIs remain sandboxed or configuration-required.
5. **Playwright E2E Suite:** Unit/integration logic tests pass via `npx tsx tests/run_tests.ts`; headless browser E2E tests are recommended in CI before commercial release.
6. **Vite Config Warning:** Non-fatal `__dirname` warning in template `vite.config.ts` left intact to preserve the platform's asset-copy plugin.
