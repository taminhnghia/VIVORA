# VIVORA Deployment Guide

## Production Domain
- **Target Vercel URL**: `https://vivora-asia.vercel.app/`
- **Canonical URLs**: Configured in `index.html`, `public/robots.txt`, `public/sitemap.xml`, and QR verification links (`https://vivora-asia.vercel.app/?verify=<credentialCode>`).
- **Vercel Config (`vercel.json`)**: Builds Vite SPA (`dist/`), adds security headers (`nosniff`, `SAMEORIGIN`, `strict-origin-when-cross-origin`), and rewrites non-`/api/*` routes to `/index.html`.

## Environment Variables (No Secrets in Client)
- `APP_MODE`: `demo` (default) or `official`
- `DEMO_LOGIN_ENABLED`: `false` in `official` production
- `DEMO_RESET_ENABLED`: `false` in `official` production
- `GEMINI_API_KEY`: Server-side only for AI Concierge / Learning Assistant
- `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY`: Required before enabling persistent Official mode

## Database Migrations
Apply `supabase/migrations/001_initial_schema.sql` and `supabase/migrations/002_education_ecosystem.sql` against PostgreSQL/Supabase before switching to `APP_MODE=official`.

## Local / Node Build & Run
```bash
npm install
npm run build
npx tsx tests/run_tests.ts
npm start
```
