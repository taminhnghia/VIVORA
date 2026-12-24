# VIVORA — Known Issues & External Blockers (SMP 08+09+10 / V6.0)

1. **Live Supabase Databases Pending**: `server/v5Repo.ts` uses real Supabase queries when attached and **fails closed** in `official` mode (`OFFICIAL_DATABASE_REQUIRED`). Because no `DEMO_SUPABASE_*` or `OFFICIAL_SUPABASE_*` credentials are configured in this sandbox, Build/Demo runs in explicit `sandbox_in_memory` mode (`GET /api/db/status`).
2. **Legacy In-Memory Core Server State**: `server.ts` still holds `sessions`, `officialAccounts`, and `demoDatasets` in process memory for sandbox compatibility; full production auth/session migration requires live Supabase Auth + PostgreSQL.
3. **Migrations `001–006` Not Yet Applied Live**: Syntax errors (`CREATE POLICY IF NOT EXISTS`, `TEXT` vs `UUID` FKs, broken `appointments` index) are fixed and verified statically, and `006_smp08_10_v6_repairs.sql` is ready, but live PostgreSQL execution awaits attached Supabase instances.
4. **Media Universe Scale**: 6 actual unique verified JPEG assets exist on disk under `/public/images/` vs 100 initial / 3,200 full expansion target.
5. **External Providers & Live Deployment**: No GitHub push token, Vercel CLI token, PayOS merchant keys (`PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY`), Email/SMS/Zalo providers, or ViecAI API key configured in this sandbox. Live checkout intentionally stays disabled (`503 PAYMENT_PROVIDER_NOT_CONFIGURED`). Push to `taminhnghia/VIVORA` and redeploy on Vercel to update `https://vivora-asia.vercel.app/`.
6. **Playwright / Lighthouse / Core Web Vitals**: Browser binaries are unavailable in this sandbox; automated E2E screenshots and p75 Web Vitals (targets: LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1) remain to be measured in CI/staging.


