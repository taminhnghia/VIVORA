# VIVORA User Journey Audit (SMP 04)

| Journey | Status | Notes |
| --- | --- | --- |
| Consumer discovery → C01–C08 → Search | Verified (code + tests) | Vietnamese diacritic-insensitive search excludes private care routines and unauthorized workspaces. |
| 3-step booking & overlap conflict guard | Verified (code + tests) | Server validates slot conflicts, integer VND promos, and regulated exclusions. |
| Commerce cart → checkout (Sandbox) | Sandbox Only | Marked `FC03` `sandbox_only` until live PayOS settlement is configured. |
| My Life 360 privacy & export | Verified (code + tests) | `careDataSeparation` invariant enforced server-side; omitted from admin payloads. |
| Academy LMS → quiz → ISO QR credential | Verified (code + tests) | Enforces 70% pass threshold, blocks payment-only/unverified/regulated issuance, real QR matrix. |
| Business OS tenant isolation | Verified (code + RBAC) | Filters by `orgIds` unless platform admin. |
| Admin Feature Control Matrix (`FC01–FC16`) | Verified (code + tests) | Separates implementation status, entitlement override, RBAC, compliance, and config gates. |
| Build Test Data Generator (`small`/`standard`/`large`) | Verified (code + tests) | Deterministic, reconciled, failure scenarios included, paginated inspector (`<= 50/page`). |
| Official zero-transaction bootstrap | Verified (code + tests) | Starts strictly empty and blocks `/api/testdata/*`. |
| Automated browser screenshot / Playwright E2E | Not Run (External Blocker) | Playwright binary not installed in this sandbox; recommended in CI before launch. |
