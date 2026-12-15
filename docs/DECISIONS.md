# Architectural decisions and unresolved requirements

## Accepted direction

| ID | Decision | Consequence |
|---|---|---|
| D1 | Build a feature-based modular monolith: React/TypeScript web, Spring Boot API, PostgreSQL, Flyway. Apply Clean Architecture and SOLID within feature boundaries. | One deployment unit for API; modules expose application contracts, not each other's repositories. |
| D2 | Use JWT access and rotating refresh tokens for owner, optional scanner and scoped guest/recovery authentication. This supersedes cookie-backed server login sessions in `Gather/API.md`, `SECURITY.md`, `BACKEND.md`, `DATABASE.md` and `DEPLOYMENT.md`. | Revise `/auth/session` to login/refresh/logout/token status endpoints before implementation. Replace generic `sessions` storage with hashed refresh-token families and revocation metadata. Keep OTP proofs purpose-bound and short lived. |
| D3 | Use Spring Security RBAC plus resource ownership checks. Owner and scanner permissions are distinct; guest tokens carry narrow booking or recovery scope. | A JWT role alone never grants access to arbitrary bookings or events. |
| D4 | Access JWT in memory; refresh token in Secure HttpOnly cookie with rotation and reuse detection. Protect cookie-authenticated refresh/logout from CSRF and constrain CORS to approved origins. | Cross-origin cookie behavior, SameSite and domain layout require staging browser verification. No persistent browser token storage. |
| D5 | PostgreSQL transactions and constraints are authoritative for capacity, confirmation and scan outcomes. Use an outbox and idempotent workers for provider calls. | Preserve ACID for local state; gateway and SMS remain eventually consistent and require reconciliation. |
| D6 | One tier per booking, one ticket per admission, integer paise, UTC storage and Asia/Kolkata display are V1 defaults from the draft PRD. | Mixed-tier checkout and seats require later scope decisions. |

## Conflicts to resolve in contracts before coding

- `Gather/API.md` requires CSRF on all unsafe browser requests and a server session endpoint. Bearer-authenticated mutations do not use cookie CSRF; refresh/logout do. Define exact endpoint payloads, token lifetime, cookie path/domain and guest token exchange before Phase 2.
- `Gather/DATABASE.md` proposes `sessions` and `reset_tokens`. Refresh-token family, rotation, device/session listing, revocation and audit fields need a new identity migration design. Do not repurpose the proposed table without an explicit schema review.
- `Gather/PLANNING.md` puts optional scanner staff in V1.1, while `Gather/SECURITY.md` and the RBAC requirement anticipate scanner access. Implement owner check-in in V1 and design SCANNER permission now; enable staff accounts only after operator count and event assignment are confirmed.
- `Gather/PAYMENTS.md` distinguishes app-recorded verified refunds from in-app refund initiation, while `Gather/API.md` lists `/admin/bookings/{id}/refunds`. Define whether this endpoint records a provider refund or triggers one, and who can use it.
- `Gather/FRONTEND.md` supplies visual tokens and route behavior, but no actual UI reference assets or design specifications are present. Validate branding, responsive states and accessibility against client references when supplied.

## Missing product decisions and risks

| Priority | Decision needed | Default / risk until confirmed |
|---|---|---|
| Before identity build | Access/refresh TTLs, concurrent devices, forced logout, owner second factor, guest recovery lifetime and scanner role assignment | Propose 10–15 minute access tokens and rotating refresh tokens; finalize threat model and token revocation rules. |
| Before checkout | Required buyer fields, consent text, privacy policy, retention/deletion schedule, venue capacity across tiers, refund/cancellation rules, treatment of partially used bookings | Draft assumptions only; legal/privacy and inventory behavior can change schema and UI. |
| Before payments | Merchant account, provider capabilities for mobile intent/desktop QR, fees/taxes, uncertain-order lookup, refunds and settlement feed | External approval and API limits may delay launch; never infer payment success from browser redirect. |
| Before messaging | SMS provider, approved templates, OTP policy and fallback delivery | Provider approval/latency can block recovery and delivery. |
| Before production | Domain ownership, hosting plan, backup/restore targets, incident owner, actual venue connectivity, gate count and supported devices | Cookie, CORS, scan throughput and availability need real-environment verification. |

Record each resolved item with date, owner, rationale and links to amended PRD/API/tests. Revisit decisions when provider or UAT evidence changes.
