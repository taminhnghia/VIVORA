# VIVORA Deployment Guide (SMP 04)

## Production Domain
- **Target Vercel URL**: `https://vivora-asia.vercel.app/`
- **Canonical URLs**: Configured in `index.html`, `public/robots.txt`, `public/sitemap.xml`, and QR verification links (`https://vivora-asia.vercel.app/?verify=<credentialCode>`).
- **Vercel Config (`vercel.json`)**: Builds Vite SPA (`dist/`), sets security headers (`nosniff`, `SAMEORIGIN`, `strict-origin-when-cross-origin`), and rewrites non-`/api/*` routes to `/index.html`.

## Environment Variables (Server-Side Only — Never Expose Secrets)
- `APP_MODE`: `build` (default) | `demo` | `official`
- `DEMO_LOGIN_ENABLED`: `false` in `official`
- `DEMO_RESET_ENABLED`: `false` in `official`
- `TEST_DATA_SEED_ENABLED`: `false` in `demo` and `official`
- `SUBSCRIPTION_WALLS_ENABLED`: `true` in `official`
- `OFFICIAL_COMMERCE_ACTIVATED`: `false` until payment merchant verification completes
- `GEMINI_API_KEY`: Server-side only for AI Concierge (`FC11`)
- `NEXT_PUBLIC_SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` / `DATABASE_URL`: Required before enabling persistent Official mode (`FC16`)

## Database Migrations
Apply in order against PostgreSQL/Supabase before switching to `APP_MODE=official`:
1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/migrations/002_education_ecosystem.sql`
3. `supabase/migrations/003_smp04_environments_and_commercial.sql`

## Local / Node Build & Verify
```bash
npm install
npm run build
npm run lint
npx tsx tests/run_tests.ts
npm start
```
