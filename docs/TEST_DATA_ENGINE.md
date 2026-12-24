# VIVORA Deterministic Synthetic Data Engine

Implemented in `server/syntheticDataEngine.ts` and exposed only to authenticated admins in `build` mode (`GET /api/testdata/status`, `POST /api/testdata/generate`, `GET /api/testdata/records`, `POST /api/testdata/reset`).

## Presets (`DATASET_PRESETS`)
| Entity | `small` | `standard` | `large` |
| --- | ---: | ---: | ---: |
| Organizations | 4 | 48 | 300 |
| Branches | 6 | 96 | 500 |
| Professionals | 8 | 240 | 2,000 |
| Customers | 12 | 600 | 10,000 |
| Services | 10 | 300 | 5,000 |
| Products | 8 | 400 | 8,000 |
| Appointments | 20 | 1,200 | 50,000 |
| Orders | 12 | 800 | 30,000 |
| Reviews | 10 | 400 | 20,000 |
| Courses | 6 | 40 | 200 |
| Promotions | 10 | 36 | 150 |
| Suppliers | 3 | 20 | 100 |
| Partners | 6 | 60 | 500 |
| History (months) | 3 | 12 | 24 |

## Safety & Integrity Guarantees
- Deterministic `mulberry32` PRNG keyed by `seedNumber` (reproducible revenue/refund sums).
- Non-contactable test emails (`@<datasetId>.test.vivora.asia`) and synthetic phone prefixes.
- Built-in failure scenarios: cancelled/no-show appointments, refunded orders, pending verifications, low/zero stock products, and regulated locked services.
- Every run validates `orphanBranches`, `orphanServices`, `orphanAppointments`, and `negativeTotals` equal `0`.
- `GET /api/testdata/records` caps pagination at `limit <= 50` so large datasets never overload browser memory.
- `POST /api/testdata/reset` requires explicit confirmation string `RESET_ISOLATED_TEST_DATA`.
