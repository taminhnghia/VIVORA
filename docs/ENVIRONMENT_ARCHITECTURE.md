# VIVORA Environment Architecture (`build | demo | official`)

Enforced strictly on the server via `APP_MODE` (`server.ts` and `ENV_POLICY_MATRIX` in `server/featureControl.ts`). There is no public client-side environment toggle.

| Policy | `build` (default) | `demo` | `official` |
| --- | --- | --- | --- |
| Commercial entitlement override | `true` | `true` | `false` |
| Subscription walls disabled | `true` | `true` | `false` |
| Usage quotas disabled | `true` | `false` | `false` |
| Test persona switch | `true` | `true` | `false` |
| Test data generator | `true` | `false` | `false` |
| Dataset reset | `true` | `true` | `false` |
| Payment mode | `sandbox` | `sandbox` | `disabled_pending_verification` |
| Outbound notifications | `disabled` | `disabled` | `disabled` |
| Search engine indexing | `false` | `false` | `true` |
| Zero sample transactions required | `false` | `false` | `true` |

## Safety Invariants
- `build` mode **never** bypasses authentication, RBAC permissions, tenant isolation, compliance gates (`FC06`, `FC12`, `FC13`), live payment verification, or outbound notification guards.
- `official` mode initializes via `createOfficialEmptyDataset()` and returns `403 TEST_DATA_DISABLED_IN_ENV` on all `/api/testdata/*` endpoints.
