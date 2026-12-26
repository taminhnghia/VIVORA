# VIVORA — Unified Health, Beauty & Wellness Super App (V7.2.0)

> **ONE APP. ONE ACCOUNT. ONE ECOSYSTEM.**  
> **Live Well. Shine Bright.** / **Sống khỏe. Tỏa sáng theo cách riêng.**

## Version & Governance

- **Package**: `vivora`
- **Version**: `7.2.0` (centralized in `src/shared/version.ts`)
- **Baseline**: `fc64fd68ba5f0b3a4c7e2ee3f243b624d62350c0`
- **Toolchain**: Node `22`, Bun `1.4.5` (lockfile: `bun.lock`)
- **Target Domain**: `https://vivora-asia.vercel.app/`

## Core Platform Capabilities

- **Unified Design System**: Flat luxury palette — Emerald (`#164B43`), Sage (`#8EAEA0`), Ivory (`#F8F5ED`), Champagne Gold (`#D8B784`), Soft Rose (`#D8A59C`), Ink (`#222D2A`). Dual light/dark theme, compact responsive layouts, and `prefers-reduced-motion` support.
- **Five Native Languages**: `vi-VN` (default), `en`, `zh-CN`, `ja-JP`, `ko-KR` with strict translation key parity tests (including `src/i18n/v72Strings.ts`) and locale-aware integer VND formatting.
- **Real Business Experience Center (`/experience`)**: 16 switchable demo personas backed by strictly isolated server-issued sandbox workspaces, plus the real 12-scenario Business Workflow Engine (`A–L`) with full/step-by-step execution, generated record IDs, before/after state, audit trails, financial reconciliation, policy snapshots, and recovery actions.
- **Scoped 12 Simulation Adapters & 35-Domain Configuration Center**: Isolated per-workspace PayOS, SMTP, SMS, Push, Shipping, and Webhook simulation with outbox & idempotency deduplication (blocked in `official` mode), plus 35 genuinely editable config domains with draft/preview/publish/restore, effective dates, branch override inheritance, and configurable tax disclaimer.
- **Consumer Super App, Explore & Smart Booking 5.0**: Personalized home, 36-industry taxonomy mapped to C01–C08, MapLibre Geo discovery, multi-service Booking 5.0 engine, Shop & Loyalty append-only ledger.
- **My Life 360, Business OS, Academy (Extension 37) & Careers**: Private care records separated from merchant CRM, 8 Academies, LMS, Skill Passport, real ISO/IEC 18004 QR verification (demo-flagged), and ViecAI sandbox adapter.
- **Social Sharing, SEO, PWA & Integration Readiness**: Localized `SocialShareModal`, Schema.org JSON-LD, compliant PNG icons, safe service worker, and environment-aware readiness center for 9 external services without exposing secrets.

## Deterministic Asset & Quality Gate Pipeline

Run in this exact order on local checkouts, GitHub Actions, and Vercel:

```bash
bun install --frozen-lockfile   # Install pinned dependencies
bun run sync:assets             # Restore public/images/* from src/assets/images/*
bun run validate:assets         # Verify case-sensitive paths, SHA-256 & source↔public sync
bun run lint                    # TypeScript strict check (tsc --noEmit)
bun run test                    # Run automated V7.2 test suite
bun run build                   # Sync/validate assets + production Vite build
bun run test:bundle             # Verify Vercel serverless API bundle (api/index.ts)
bun run dev                     # Start unified Express + Vite dev server on port 3000
```

## V7.2 Documentation

- `CHANGELOG.md`
- `docs/V7.2_IMPLEMENTATION_REPORT.md`
- `docs/V7.2_BUSINESS_SCENARIO_MATRIX.md`
- `docs/V7.2_CONFIGURATION_MATRIX.md`
- `docs/V7.2_E2E_REPORT.md`
- `docs/V7.2_SECURITY_REPORT.md`
- `docs/V7.2_SERVICE_SETUP.md`
- `docs/V7.2_GO_LIVE_CHECKLIST.md`
