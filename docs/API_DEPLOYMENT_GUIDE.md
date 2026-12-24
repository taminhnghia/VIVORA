# VIVORA API & Vercel Deployment Guide

- **Serverless Entry**: `api/index.ts` lazily imports Express app (`export default app` in `server.ts`), avoiding `app.listen()` on Vercel serverless invocations.
- **Rewrite Safety (`vercel.json`)**: `/api/(.*)` explicitly routes to `/api/index.ts`; SPA fallback excludes `/api/`, `/assets/`, `/src/assets/`, `manifest.json`, `robots.txt`, `sitemap.xml`, and `sw.js`.
- **Operational Endpoints**:
  - `GET /api/health` — liveness, active mode, persistence driver, Vercel compatibility.
  - `GET /api/ready` — official readiness gate (returns `503` if unsafe in `official`).
  - `GET /api/db/status` — live Supabase ping & latency (or honest `sandbox_in_memory`).
- **Verification Status**: Local Express server, Vite production build, and `tsc --noEmit` verified. Live Vercel deployment not run in this sandbox (no Vercel token configured).
