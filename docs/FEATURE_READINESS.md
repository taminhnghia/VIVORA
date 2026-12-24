# VIVORA SMP 02 — Feature Readiness Registry

Status taxonomy: `Implemented and verified` · `Implemented but unverified` · `Partially implemented` · `Sandbox only` · `Configuration required` · `Compliance gated` · `Planned`

| Feature | Route / View | API Endpoint(s) | DB Migration | Permission | Environment | Status | Known Limitations |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Consumer Super App & Marketplace | `/` / `explore` / `shop` | `/api/public/bootstrap` | `001` | Public | Demo & Official | Implemented and verified | In-memory runtime store without live Supabase |
| Smart Booking & Conflict Guard | `bookings` | `/api/bookings*` | `001` | `R02+` | Demo & Official | Implemented and verified | Single-node locking |
| Promotions & Loyalty Ledger | Modal / `myLife` | `/api/promotions/preview`, `/api/loyalty/redeem` | `001` | `R02+` | Demo & Official | Implemented and verified | Sandbox payments only |
| Business OS | Workspace `business` | `/api/business/*` | `001` | `R17–R27` | Demo & Official | Implemented and verified | Tenant-isolated in memory |
| My Life 360 & Care Separation | `myLife` | `/api/mylife*`, `/api/privacy/*` | `001` | Owner only | Demo & Official | Implemented and verified | Strict separation from CRM |
| VIVORA Academy & LMS (Ext. 37) | `academy` | `/api/academy/*` | `002` | Public / `E01+` | Demo & Official | Implemented and verified | Offline SVG QR matrix (no real PKI) |
| Credential & QR Verification | `academy` (Verify QR) | `/api/credentials/verify/:id` | `002` | Public | Demo & Official | Implemented and verified | Demo credentials marked invalid for real use |
| VIVORA Skill Passport | `myLife` (Skill Passport) | `/api/passport*` | `002` | Owner only | Demo & Official | Implemented and verified | Employer read view in sandbox |
| Training OS | Workspace `training` | `/api/training/*` | `002` | `E02–E16` | Demo & Official | Implemented and verified | Org-scoped in memory |
| VIVORA Careers | `careers` | `/api/careers/*` | `002` | Public / `E01+` | Demo & Official | Implemented and verified | No employment guarantees |
| ViecAI Recruitment Adapter | `careers` | Seed adapter | `002` | `E14` | Demo | Sandbox only | External API credentials required |
| AI Concierge & Learning Assistant | Drawer / `academy` | `/api/ai/concierge`, `/api/ai/learning` | N/A | Public | Both | Configuration required | Uses honest non-AI guided fallback without `GEMINI_API_KEY` |
| Regulated Clinical & Invasive Training | `explore` / `academy` | Blocked server-side | `001`, `002` | Blocked | Locked | Compliance gated | Requires statutory licensing & audit |
| Subscription Passes (`V09`) | `membership` | Flagged `demo_only` | `001` | Flagged | Demo | Sandbox only | Compliance & payment verification required |
| Live Payments (PayOS / VietQR) | Checkout | Sandbox stubs | `001` | N/A | Official blocked | Configuration required | Provider merchant keys not configured |
| Supabase Persistent DB | Backend | SQL files ready | `001`, `002` | N/A | Pending | Configuration required | No `DATABASE_URL` provisioned in sandbox |
| Vercel Production Deployment | Hosting | Node/Express server | N/A | N/A | Pending | Configuration required | No Vercel token or Git push credentials in sandbox |
