# VIVORA — Known Issues & External Blockers (SMP 06+07 / V5.0)

1. **In-Memory Runtime Store (External DB Pending)**: Shared Supabase fallback has been removed. Until separate `DEMO_SUPABASE_URL` / `DEMO_SUPABASE_SERVICE_ROLE_KEY` and `OFFICIAL_SUPABASE_URL` / `OFFICIAL_SUPABASE_SERVICE_ROLE_KEY` projects are attached, runtime uses explicit `sandbox_in_memory` mode (`GET /api/db/status`) and `server/v5Routes.ts` stores journal/waitlist/RFQ records in process memory.
2. **Migration 005 Not Yet Applied Live**: `supabase/migrations/005_smp06_07_v5_persistence.sql` is authored with indexes, `uq_active_appointment_slot`, and RLS policies, but requires live PostgreSQL execution once Supabase projects are connected.
3. **Ultra Dataset Execution**: `ultra` preset (1M+ rows) queues via async batch planner; actual 1M+ row persistence requires attached PostgreSQL/Supabase.
4. **Media Universe Scale**: 6 actual verified JPEG assets exist on disk under `/public/images/` vs 3,200 expansion target.
5. **External Credentials & Live Deploy**: No GitHub push token, Vercel CLI token, PayOS/VietQR merchant keys (`PAYOS_CHECKSUM_KEY`), Email/SMS/Zalo providers, or ViecAI API key configured in this sandbox. Push and redeploy to Vercel to update `https://vivora-asia.vercel.app/`.
6. **Playwright / Lighthouse**: Browser binaries unavailable in this sandbox; automated E2E screenshots and p75 Web Vitals remain to be captured in CI/staging.

