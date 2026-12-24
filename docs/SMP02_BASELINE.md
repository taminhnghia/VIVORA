# VIVORA SMP 02 — Baseline Audit

**Date:** 2026-12-24  
**Baseline Release:** V1.0 (SMFP 01)  
**Target Upgrade:** VIVORA SMP 02 — Compact Premium Super App & Extension 37 (Unified Education, Training, Certification & Career Ecosystem)

## Verified SMFP 01 Capabilities
- **Architecture:** Single React 19 + Vite 8 + Express 4 modular monolith (`tsx server.ts` on port 3000) with server-side AI proxy (`/api/ai/concierge`) and `dist/` static serving.
- **Localization:** 5 native locales (`vi-VN` default, `en`, `zh-CN`, `ja-JP`, `ko-KR`) with strict TypeScript `TranslationDict` key parity.
- **Master Data & Identifiers:** Preserved `R01–R36` roles, `IND01–IND36` industries, `MD01–MD30` domains, `V01–V20` feature flags, `P01–P40` promotion templates, 6 membership tiers, 6 subscription passes, and 11 ecosystem adapters.
- **Security Baseline:** Auth tokens held strictly in React memory (`Authorization: Bearer`); passwords hashed via `scryptSync` + `timingSafeEqual`; self-registration restricted from privileged/verified roles; regulated clinical/pharmacy items gated; append-only loyalty ledger with idempotency keys; isolated per-session demo workspace datasets.
- **Build & Test Baseline (V1.0):** `vite build` succeeded, `tsc --noEmit` 0 errors, `npx tsx tests/run_tests.ts` 8/8 passed, `bun audit` 0 vulnerabilities (296 packages).

## Gaps Targeted in SMP 02 + Extension 37
1. **Design Density V2:** Header height (64px) and spacing can be tightened toward the compact premium 44–52px bar, zero-gradient flat surfaces, tighter card radii, and denser data views.
2. **Education & Academy Ecosystem (Ext. 37):** No education models, academies, courses, LMS, attendance, exams, practical assessments, credential engine, QR verification, Skill Passport, careers/internships, education finance, or Training OS yet.
3. **Database Migrations:** Only `supabase/migrations/001_initial_schema.sql` exists; needs incremental `002_education_ecosystem.sql`.
4. **Documentation & Governance:** Missing `FEATURE_READINESS.md`, `SECURITY_REVIEW.md`, `RESPONSIVE_TEST_REPORT.md`, `KNOWN_ISSUES.md`, and `SMP02_IMPLEMENTATION_REPORT.md`.

## Environment & External Blockers (Honest Disclosure)
- **Git / GitHub Push:** No remote git credentials or push token configured in this sandbox; changes exist in the workspace only.
- **Supabase / PostgreSQL:** No live `DATABASE_URL` or Supabase credentials provisioned; runtime uses isolated in-memory stores with SQL migration artifacts ready to apply.
- **Vercel Deployment:** No Vercel token or CLI deployment credentials in sandbox; server remains compatible with Node/Express hosting and documents serverless constraints honestly.
- **Payments / OAuth / Email:** PayOS, VietQR webhooks, Zalo/Google OAuth, and SMTP are sandbox-only or configuration-required.
- **Gemini AI API:** Optional server-side `GEMINI_API_KEY`; when absent or placeholder, AI Concierge and Learning Assistant automatically fall back to honest non-AI guided responses.
