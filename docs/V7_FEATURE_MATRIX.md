# VIVORA V7.0 — Feature Matrix

| Module / Capability | Status | Environment | External Dependency / Notes |
| --- | --- | --- | --- |
| Unified Brand Identity, Favicon, Avatar, OG Thumbnail | Implemented & Tested | All | 12 verified assets on disk (3,200 expansion target tracked separately) |
| Asset Integrity Sync & Case-Sensitive Check | Implemented & Tested | CI / All | `scripts/sync-media-assets.ts` |
| 5 Native Languages (`vi-VN`, `en`, `zh-CN`, `ja-JP`, `ko-KR`) | Implemented & Tested | All | Strict key parity across all 5 dictionaries |
| Consumer Home, Explore, Search, Compare | Implemented & Tested | Build / Demo | Uses reconciled synthetic dataset until live DB configured |
| Smart Booking 4.0 & 5.0 Engine | Implemented & Tested | Build / Demo | Live concurrent DB exclusion requires Supabase migrations `001–006` |
| MapLibre Geo Discovery | Implemented | Build / Demo | Optional licensed tile URL via `VITE_MAP_TILE_URL` |
| My Life 360 & Skin Journal | Implemented & Tested | Build / Demo | Per-user privacy enforced; live DB persistence needs Supabase |
| Business OS & Multi-Module Dashboard | Implemented | Build / Demo | Tenant-isolated; live data needs Supabase |
| VIVORA Academy (Ext 37) & Skill Passport QR | Implemented & Tested | Build / Demo | Demo credentials flagged non-valid; real ISO/IEC 18004 QR |
| ViecAI Careers Adapter | Demo-Only (Sandbox) | Build / Demo | Real partner API not yet connected |
| Shop, Integer VND Promotions & Loyalty Ledger | Implemented & Tested | Build / Demo | Append-only idempotency enforced |
| PayOS Payment Integration | Gated (Disabled) | Official Ready Code | Needs `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY` |
| Google One-Tap Sign-In | Gated (Fail-Closed) | All | Needs `GOOGLE_CLIENT_ID`, `VITE_GOOGLE_CLIENT_ID` |
| Social Share Modal + QR Code | Implemented & Tested | All | Safe anchor links, Web Share API, copy link, QR code |
| PWA Manifest, PNG Icons, Install Prompt & Safe SW | Implemented & Tested | All | Compliant PNG icons (`192`, `512`, `maskable`, `180`) |
| Admin Integration Readiness Center | Implemented & Tested | Admin | Tracks 9 providers without exposing secrets |
| Gemini Concierge | Gated (Guided Fallback) | All | Needs `GEMINI_API_KEY`; falls back safely to non-AI guide |
| SMTP Outbound Email | Gated (Disabled) | Official | Needs `SMTP_*` credentials |
| Sentry Monitoring | Gated (Optional) | Official | Needs `SENTRY_DSN` |
| Regulated Clinical / Medical Services | Compliance-Gated | Disabled | Locked pending legal/licensing approval |
