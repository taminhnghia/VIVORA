# VIVORA — Unified Health, Beauty & Wellness Super App (V7.0.0)

> **ONE APP. ONE ACCOUNT. ONE ECOSYSTEM.**  
> **Live Well. Shine Bright.** / **Sống khỏe. Tỏa sáng theo cách riêng.**

## Version & Governance

- **Package**: `vivora`
- **Version**: `7.0.0` (centralized in `src/shared/version.ts`)
- **Baseline**: `dc7065c12eca79c17e063606782e6115d9143368`
- **Toolchain**: Node `22`, Bun `1.4.5` (lockfile: `bun.lock`)
- **Target Domain**: `https://vivora-asia.vercel.app/`

## Core Platform Capabilities

- **Unified Design System**: Flat luxury palette — Emerald (`#164B43`), Sage (`#8EAEA0`), Ivory (`#F8F5ED`), Champagne Gold (`#D8B784`), Soft Rose (`#D8A59C`), Ink (`#222D2A`). Dual light/dark theme, compact responsive layouts, and `prefers-reduced-motion` support.
- **Five Native Languages**: `vi-VN` (default), `en`, `zh-CN`, `ja-JP`, `ko-KR` with strict translation key parity tests and locale-aware integer VND formatting.
- **Consumer Super App, Explore & Smart Booking 5.0**: Personalized home, 36-industry taxonomy mapped to C01–C08, MapLibre Geo discovery, multi-service Booking 5.0 engine (buffers, breaks, holidays, group sessions, waitlists, recurring schedules, refund policy tiers), Shop & Loyalty append-only ledger.
- **My Life 360 & Family Care**: Routines, goals, private skin journal, family delegation, privacy center, JSON export.
- **Business OS, VIVORA Academy (Extension 37) & Careers**: Multi-module merchant workspace, 8 Academies, LMS, Skill Passport, real ISO/IEC 18004 QR verification (demo-flagged, never issued on payment alone), and ViecAI sandbox adapter.
- **Social Sharing, SEO & PWA**: Localized `SocialShareModal` with QR code & entity captions (`service`, `product`, `provider`, `course`, `event`, `promotion`, `article`), Schema.org JSON-LD, `robots.txt`, `sitemap.xml`, compliant PNG icons (`192`, `512`, `maskable`, `apple-touch-icon`), safe service worker, and in-app install prompt.
- **Admin Integration Readiness Center**: Environment-aware readiness dashboard for Supabase Demo/Official, Google OAuth, PayOS, SMTP, Gemini, MapLibre, Sentry, Vercel, and Domain/DNS without exposing secrets.

## Scripts & Quality Gates

```bash
bun install --frozen-lockfile   # Install pinned dependencies
bun run validate:assets         # Verify case-sensitive paths, SHA-256 & source↔public sync
bun run sync:assets             # Restore missing public/images/* from src/assets/images/*
bun run lint                    # TypeScript strict check (tsc --noEmit)
bun run test                    # Run automated V7.0 test suite
bun run build                   # Production Vite build
bun run test:bundle             # Verify Vercel serverless API bundle (api/index.ts)
bun run dev                     # Start unified Express + Vite dev server on port 3000
```

## V7.0 Documentation

- `CHANGELOG.md`
- `docs/V7_IMPLEMENTATION_REPORT.md`
- `docs/V7_TEST_REPORT.md`
- `docs/V7_SECURITY_REVIEW.md`
- `docs/V7_FEATURE_MATRIX.md`
- `docs/V7_SERVICE_SETUP.md`
- `docs/V7_GO_LIVE_CHECKLIST.md`
