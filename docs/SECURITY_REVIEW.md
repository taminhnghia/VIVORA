# VIVORA SMP 02 — Security & Privacy Review

## Verified Safeguards
- **In-Memory Session Tokens:** Bearer tokens are stored strictly in React state memory (`Authorization: Bearer`), never written to `localStorage` or `sessionStorage`. Only UI preferences (`locale`, `theme`) are stored in `localStorage`.
- **Password Hashing:** `scryptSync` with random per-user salt and `timingSafeEqual` verification.
- **No Privilege Escalation on Self-Registration:** `/api/auth/register` always assigns non-privileged `R02` (and optional `R04`), never granting verified professional, training issuer, business admin, or platform admin permissions.
- **Credential Issuance Integrity (Ext. 37.07):** `/api/training/credentials/issue` strictly enforces verified academy status, explicit `authorizedCredentialTypes`, compliance block on `regulated_professional`, full lesson completion, required practical hours, quiz score ≥ 70%, and passed practical rubric. **Payment alone never issues a credential.**
- **Privacy-Preserving Public QR Verification:** Public verification endpoint redacts holder full names unless the holder explicitly enables `showPublicHolderName`, and hides practical hours unless `showPracticalHours` is enabled. All demo credentials carry `isDemoSynthetic: true` and an explicit invalid-for-real-world-use notice.
- **Cross-Tenant Isolation:** Business OS and Training OS endpoints verify organization ownership (`authz.orgIds`) on every mutation and reject cross-tenant requests with HTTP `403 TENANT_ISOLATION_VIOLATION`.
- **Care & Personal Data Separation:** `careRoutines` and `familyMembers` are omitted from Business CRM and Admin Overview payloads; `sensitiveAccessGranted` is fixed to `false`.
- **AI Safety:** Server-side `GEMINI_API_KEY` only (no client key UI), emergency escalation in Concierge, non-diagnostic / non-issuing system instructions, and honest `guided_non_ai` fallback when unconfigured.

## Residual Risks / Next Hardening Steps
- Replace in-memory `sessions` and `demoDatasets` maps with PostgreSQL/Supabase persistent storage and row-level security once `DATABASE_URL` and auth keys are provisioned.
- Add asymmetric PKI digital signatures (Ed25519) for production credential verification tokens before issuing real-world certificates.
- Configure external WAF, rate-limiting store (Redis), and verified SMTP/OAuth providers prior to official commercial activation.
