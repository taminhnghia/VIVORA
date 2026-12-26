# VIVORA V7.0 — Security Review

## Verified Safeguards
1. **Secrets & Credential Boundaries**: All private credentials (`DEMO_SUPABASE_SERVICE_ROLE_KEY`, `OFFICIAL_SUPABASE_SERVICE_ROLE_KEY`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY`, `SMTP_PASS`, `GEMINI_API_KEY`) stay exclusively in server-side `process.env` and `.env.example` placeholders. The Admin Integration Readiness Center (`server/integrationReadiness.ts`) returns only boolean `configured` flags and missing key names — verified by automated test never to emit secret values.
2. **Demo / Official Isolation**: `resolveSupabaseConfig` rejects shared fallback credentials and rejects identical Demo and Official Supabase project URLs (`IDENTICAL_DEMO_AND_OFFICIAL_DB_FORBIDDEN`). `createV5Repository('official', null)` fails closed (`OFFICIAL_DATABASE_REQUIRED`).
3. **Safe Error Handling & Correlation IDs**: Express middleware assigns `X-Correlation-Id` per request and catches unexpected `/api` errors with `{ error: 'INTERNAL_SERVER_ERROR', correlationId }` — preventing stack-trace disclosure.
4. **Authentication & Authorization**: `scrypt` password hashing with `crypto.timingSafeEqual`. Protected admin routes require `requireAuth` + `requireAdmin`. Google ID token verification checks `aud` and `email_verified` and fails closed when unconfigured.
5. **Payment Security**: PayOS webhook verification uses canonical sorted key query-string HMAC-SHA256 (`verifyPayosSignature`) and strict state-transition validation (`canTransitionPayosStatus`). Live payments remain disabled until credentials and approval are configured.
6. **Service Worker Privacy**: `public/sw.js` explicitly excludes `/api/`, auth, login, logout, session, care, wellness, health, skin-journal, mylife, loyalty, payment, payos, checkout, order, booking, appointment, admin, and demo paths from caching.
7. **XSS & Header Hardening**: React JSX rendering (including QR SVG generation via `QrMatrix.tsx`) avoids raw HTML injection. `vercel.json` sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`.

## Remaining Security Hardening Before Official Launch
- Migrate remaining in-memory `sessions`, `officialAccounts`, and `demoDatasets` maps in `server.ts` onto Supabase Auth + PostgreSQL persistent tables.
- Add distributed rate limiting (Redis/Upstash or edge WAF) for serverless deployments instead of process-local memory buckets.
- Complete external penetration test and Vietnamese Personal Data Protection Decree compliance review prior to activating health/wellness data in `official` mode.
