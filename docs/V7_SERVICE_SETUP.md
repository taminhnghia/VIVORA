# VIVORA V7.0 — One-Time Service Setup Guide

Follow the **TIM Standard**: *Code First → Services Last → One-Time Setup → Go Live.*

## 1. Supabase (Strictly Isolated Projects)
Create **two separate** Supabase projects:
- **Demo / Build**: set `DEMO_SUPABASE_URL`, `DEMO_SUPABASE_SERVICE_ROLE_KEY`.
- **Official**: set `OFFICIAL_SUPABASE_URL`, `OFFICIAL_SUPABASE_SERVICE_ROLE_KEY`.
Apply migrations in order: `001` through `006` under `supabase/migrations/`.

## 2. Google OAuth (One-Tap)
- Create a Web OAuth Client ID in Google Cloud Console.
- Add authorized JavaScript origins (`https://vivora-asia.vercel.app`, `http://localhost:3000`).
- Set `GOOGLE_CLIENT_ID` and `VITE_GOOGLE_CLIENT_ID`.

## 3. PayOS
- Register merchant sandbox & official accounts at PayOS.
- Set `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY`, and `PAYOS_WEBHOOK_URL`.
- Leave `OFFICIAL_COMMERCE_ACTIVATED=false` until webhook reconciliation is verified in staging.

## 4. SMTP / Email
- Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`.

## 5. Gemini AI
- Set server-side `GEMINI_API_KEY` (never expose via `VITE_*`).

## 6. Map Provider
- Set `MAP_PROVIDER=maplibre` and `VITE_MAP_TILE_URL` to a properly licensed tile endpoint with attribution.

## 7. Monitoring (Sentry)
- Set `SENTRY_DSN` for server/client exception correlation.

## 8. Vercel and DNS
- Connect `https://github.com/taminhnghia/VIVORA.git` to Vercel.
- Build command: `bun run build`, Output directory: `dist`.
- Set `PUBLIC_DOMAIN=vivora-asia.vercel.app`, `APP_URL=https://vivora-asia.vercel.app`, `VITE_APP_URL=https://vivora-asia.vercel.app`, and `DNS_VERIFIED=true` after verifying HTTPS records.
