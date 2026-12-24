# VIVORA Centralized Feature Control Matrix (`FC01–FC16`)

Defined in `server/featureControl.ts` and inspectable by authorized admins in **Admin Center → Feature Flags**.

## Implementation Statuses
- `fully_functional` — Working end-to-end with server-side validation.
- `partially_functional` — Working with documented fallback (e.g., AI Concierge without Gemini key).
- `sandbox_only` — Interactive workflow with sandbox settlement only.
- `configuration_required` — Code/migration ready; waiting on external credentials.
- `compliance_gated` — Always blocked pending legal/regulatory authorization.
- `not_implemented` — Reserved state; always blocked.

## Evaluation Order
1. `not_implemented` → blocked
2. `complianceGated` → blocked (`compliance_gated`)
3. `allowedModes` excludes `APP_MODE` → blocked (`environment_blocked`)
4. Missing `requiresPermission` → blocked (`permission_denied`)
5. `configuration_required && !integrationReady` → blocked (`configuration_required`)
6. `subscriptionRestricted && !hasActivePaidPlan` → allowed as `build_entitlement_override` in `build`/`demo`, otherwise blocked (`subscription_required`)
7. Otherwise → enabled (`allowed`)

## Key Registry Items
- **FC01–FC02, FC07**: Core discovery, booking conflict guard, My Life 360 (`free`, `fully_functional`).
- **FC03, FC06**: Commerce checkout (`sandbox_only`), 6 Subscription Passes (`sandbox_only`, `complianceGated`).
- **FC04–FC05, FC08–FC10**: Promotions P01–P40, Loyalty ledger, Academy/ISO QR, Business OS, Training OS (`fully_functional`, commercial entitlements overridden in `build`).
- **FC11**: AI Concierge (`partially_functional`, Gemini + deterministic non-AI fallback).
- **FC12**: Clinical Healthcare & Dermatology (`compliance_gated`).
- **FC13–FC14, FC16**: Live PayOS payments, live Email/SMS/Zalo outbound, Supabase/PostgreSQL persistence (`configuration_required`).
- **FC15**: Test Data Control Center (`fully_functional`, allowed only in `build`/`demo`, admin-only).
