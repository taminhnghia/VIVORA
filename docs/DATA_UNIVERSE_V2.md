# VIVORA Data Universe V2.0

Extended directly inside `server/syntheticDataEngine.ts`:
- Preserved: `small`, `standard`, `large`.
- Added: `presentation_demo` (24 orgs, 40 branches, 96 pros, 240 customers, 120 services, 160 products, 480 appointments, 320 orders, 200 reviews, 24 courses, 40 promos, 12 months).
- Added: `ultra` target specification (1,000 orgs, 2,500 branches, 10,000 pros, 100,000 customers, 20,000 services, 50,000 products, 500,000 appointments, 300,000 orders, 150,000 reviews, 1,000 courses, 10,000 lessons, 5,000 jobs, 2,000 promos, 100,000 vouchers, 1,000,000 loyalty txns, 2,000 articles, 1,000 events, 1,000 care programs, 36 months).
- Async batch job lifecycle: `createUltraBatchPlan()`, `getUltraBatchJob()`, `cancelUltraBatchJob()`, `listUltraBatchJobs()` — exposed only to Build admins via `/api/testdata/ultra-batch`.
- Localization: Replaced `allLoc` duplicates on generated services, products, org descriptions, and professional titles with 5-language templates.
- Geography: All generated branches receive deterministic fictional `latitude`, `longitude`, `district`, `marketCode`, and `locationAccuracyM`.
