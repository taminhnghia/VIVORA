# VIVORA SMP 05 — Baseline Audit

- **Starting Baseline**: SMP 04 V3.0 (React 19, Vite 8, TypeScript, Express, Tailwind CSS v4, Recharts, Zod, QRCode ISO/IEC 18004, `@google/genai`).
- **Tests Passing at Baseline**: 22 / 22 (`npx tsx tests/run_tests.ts`).
- **Verified Gaps Targeted in SMP 05**:
  1. `vercel.json` had SPA fallback without an explicit `/api/*` serverless handler (`api/index.ts`).
  2. No real `@supabase/supabase-js` repository adapter or `/api/ready` / `/api/db/status` endpoints.
  3. No centralized Media Asset Management registry tracking actual assets (6) vs target catalog (3,200).
  4. No MapLibre GL JS interactive map, versioned Vietnamese 8-market geo bounds, or demand heatmap.
  5. `ExploreView` `availableToday` filter checked only `!srv.regulated` instead of branch status and staff schedules.
  6. `syntheticDataEngine.ts` used `allLoc` copies on generated items and lacked `presentation_demo` & `ultra` presets and async batch tracking.
  7. No Community Events discovery panel or consent-gated Mirror & Skin Insight foundation.
