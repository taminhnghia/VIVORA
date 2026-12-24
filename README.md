# VIVORA — Unified Health, Beauty & Wellness Super App (SMFP 01)

> **ONE APP. ONE ACCOUNT. ONE ECOSYSTEM.**
> **Live Well. Shine Bright.** / **Sống khỏe. Tỏa sáng theo cách riêng.**

## Overview

VIVORA is a unified modular-monolith platform connecting consumers, families, professionals, beauty & wellness businesses, suppliers, affiliates, and platform administrators under one identity system and shared design language.

## Key Capabilities Implemented (V1.0 / SMFP 01)

- **Unified Design System**: Emerald (`#164B43`), Sage (`#8EAEA0`), Ivory (`#F8F5ED`), Champagne Gold (`#D8B784`), Soft Rose (`#D8A59C`), Ink (`#222D2A`). Dual light/dark theme with Vietnamese & CJK typography (`Cormorant Garamond`, `Plus Jakarta Sans`, `IBM Plex Mono`, Noto CJK fallbacks).
- **Five Native Languages**: `vi-VN` (default), `en`, `zh-CN`, `ja-JP`, `ko-KR` with strict compile-time key parity and locale-aware VND/date formatting.
- **Consumer Super App**: Editorial Home, Explore/Search (36 industry taxonomy with compliance gating), 3-step Smart Booking with real-time double-booking prevention and server-side promotion preview, Shop & Sandbox Checkout, Membership Tiers (6 tiers + 6 gated Pass plans), and My Life 360 (8 care dimensions, routine tracker, family delegation, append-only VP points ledger, privacy center & JSON export).
- **Business Operating System**: Multi-module workspace (Overview + Recharts analytics, Appointment Calendar & check-in/completion desk, non-clinical Customer CRM, Service Catalog, Sales, Promotions + 40 template registry, Branches & Staff settings).
- **Platform Admin Center**: Verification Queue (`Approve` / `Reject` audited), Master Data Center (MD01–MD30, R01–R36, 11 ecosystem adapters), V01–V20 Feature Flag toggles, Audit Logs, and Environment Mode view.
- **Isolated Demo Experience Center**: One-click access to 9 personas with session-isolated datasets and reset capability (blocked when `APP_MODE=official`).
- **Safe AI / Guided Concierge**: Server-side `/api/ai/concierge` endpoint using `@google/genai` (`gemini-helium`, `store: false`) when `GEMINI_API_KEY` is configured, falling back honestly to clearly labeled non-AI guided assistance with medical emergency escalation.
- **Database Migration**: Production-ready Supabase PostgreSQL schemas in `supabase/migrations/001_initial_schema.sql` and incremental `002_education_ecosystem.sql` with RLS policies, integer VND currency columns, append-only ledger uniqueness, double-booking exclusion constraints, and credential issuance guards.
- **SMP 02 & Extension 37 — Education, Certification & Careers**: Compact 48px V2 shell, 3 education models, 8 VIVORA Academies, 16 org-scoped education roles (`E01–E16`), Course Marketplace & comparison, LMS (lessons, practical logs, quizzes, AI Learning Assistant), Credential & offline SVG QR Verification (privacy-preserving, demo-invalid notice, never issued on payment alone), user-controlled VIVORA Skill Passport, VIVORA Careers (+ ViecAI sandbox adapter), and Training OS (attendance, assessments, issuance/revocation, integer VND finance chart & CSV export).

## Scripts

```bash
npm run dev      # Start unified Express + Vite dev server on port 3000
npm run test     # Run automated unit tests (SMFP 01 + Extension 37)
npm run lint     # TypeScript strict check (tsc --noEmit)
npm run build    # Production Vite build
```

## Documentation

See `docs/SMP02_BASELINE.md`, `docs/SMP02_IMPLEMENTATION_REPORT.md`, `docs/FEATURE_READINESS.md`, `docs/SECURITY_REVIEW.md`, `docs/RESPONSIVE_TEST_REPORT.md`, `docs/KNOWN_ISSUES.md`, and `docs/DEPLOYMENT.md`.
