# VIVORA Architecture & Security Summary

## Modular Monolith Structure

- `server.ts`: Express API server handling auth (`scrypt` password hashes + in-memory Bearer sessions), isolated demo workspace sessions, strict RBAC & tenant isolation, promotion/loyalty engines, rate limiting, and server-side Gemini AI Concierge.
- `server/engines.ts`: Pure integer-VND business logic (promotion rules, idempotent append-only loyalty ledger, tier qualification, booking overlap conflict check).
- `server/seed.ts`: Deterministic synthetic seed dataset for isolated Demo sessions.
- `src/shared/`: Shared TypeScript domain contracts and master registries (36 roles, 36 industries, 6 tiers, 20 feature flags, 40 promotion templates, 30 master data domains, 11 ecosystem adapters).
- `src/i18n/`: Five native dictionaries (`vi-VN`, `en`, `zh-CN`, `ja-JP`, `ko-KR`) enforcing exact key parity via `TranslationDict`.
- `supabase/migrations/001_initial_schema.sql`: Normalized multi-tenant PostgreSQL schema with Row Level Security.

## Security & Privacy Controls

1. Passwords hashed with per-user salted `crypto.scryptSync` and checked via `crypto.timingSafeEqual`.
2. Auth session tokens stay in React memory (`Authorization: Bearer`), never in browser `localStorage`.
3. Self-registration strictly assigns `R02` (Individual Customer); users cannot self-assign privileged or verified professional roles.
4. Regulated industries (clinical, dental, pharmacy, supplements) and paid recurring Passes remain compliance-gated.
5. `care_routines` and `family_permissions` are strictly scoped to the owning user; platform administrators cannot automatically inspect sensitive care data.
6. Commercial CRM records exclude clinical health fields.
7. `APP_MODE=official` disables `/api/demo/session` and `/api/demo/reset` and enforces pending-provider payment statuses.
