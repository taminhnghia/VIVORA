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
2. Run `supabase/migrations/001_initial_schema.sql` against both databases.
3. Configure `.env` variables in Vercel (`develop` branch → `vivora-demo`, `main` branch → `vivora`).
4. Set `GEMINI_API_KEY` server-side in Secrets / Vercel Environment Variables (never expose via `VITE_` or `NEXT_PUBLIC_`).
5. Verify `/api/health` confirms expected `appMode`, `demoLoginEnabled`, and `paymentMode`.
6. Complete legal/clinical review before unlocking regulated industries or paid subscription Passes.
