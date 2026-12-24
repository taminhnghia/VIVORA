# VIVORA Performance Report (SMP 05)

- **Data Pagination**: `/api/testdata/records` caps payloads at `limit <= 50` rows/page; `supabaseRepo.listPaginated()` enforces `limit <= 50`.
- **Large Dataset Guard**: Synchronous generation capped at `large`; `ultra` (1M+ rows) routed to async batch queue (`createUltraBatchPlan`).
- **Assets**: `loading="lazy"` on Media Universe previews; `Cache-Control: public, max-age=31536000, immutable` on `/src/assets/*` in `vercel.json`.
- **Core Web Vitals Targets**: Mobile LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1. Real-user/Lighthouse p75 measurements were **not** captured in this sandbox and should be recorded against the deployed Vercel preview URL.
