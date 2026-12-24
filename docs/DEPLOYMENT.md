# VIVORA Deployment Guide (Demo & Official)

## Environment Matrix

| Variable | `vivora-demo` | `vivora` (Official) |
| --- | --- | --- |
| `APP_MODE` | `demo` | `official` |
| `DEMO_LOGIN_ENABLED` | `true` | `false` |
| `DEMO_RESET_ENABLED` | `true` | `false` |
| `PAYMENT_MODE` | `sandbox` | `disabled_pending_verification` |
| `OUTBOUND_NOTIFICATION_MODE` | `disabled` | configured provider |

## Setup Steps

1. Create two independent Supabase projects: `vivora-demo` and `vivora-official`.
2. Run `supabase/migrations/001_initial_schema.sql` followed by `supabase/migrations/002_education_ecosystem.sql` against both databases.
3. Configure `.env` variables in hosting (`develop` branch → `vivora-demo`, `main` branch → `vivora`). Note: because the app runs an Express server (`tsx server.ts`) with Vite middleware in dev and static `dist/` in prod, host on Node/Cloud Run/Container platforms or wrap Express routes as serverless handlers for Vercel.
4. Set `GEMINI_API_KEY` server-side in Secrets / Environment Variables (never expose via `VITE_` or `NEXT_PUBLIC_`).
5. Verify `/api/health` confirms expected `appMode`, `demoLoginEnabled`, and `paymentMode`.
6. Complete legal/clinical review before unlocking regulated industries, regulated professional credentials, or paid subscription Passes.
