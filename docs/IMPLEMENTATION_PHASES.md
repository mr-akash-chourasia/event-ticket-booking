# Dependency-ordered implementation phases

Each phase includes JavaDoc/TSDoc, global error handling, structured logging, audit events where relevant, unit and PostgreSQL integration tests, security review, and CI evidence. A phase passes only when its checks and acceptance criteria are demonstrated, then recorded in `IMPLEMENTATION_STATUS.md`.

## 0. Resolve contracts and dependencies

- [ ] Confirm PRD gaps in `DECISIONS.md`, especially JWT/guest token flows, refund semantics, privacy, capacity and scanner staffing.
- [ ] Amend API, security and schema contracts for JWT access/refresh, RBAC, CSRF boundaries, expiry and revocation.
- [ ] Obtain provider sandbox accounts, UI references, domain plan and measurable launch targets.

**Acceptance:** Signed-off endpoint/state diagrams and ownership of every external dependency; no contradictory session contract remains.

## 1. Foundation and delivery pipeline (depends on 0)

- [ ] Scaffold Java 21 Spring Boot API, React/TypeScript/Vite web, Docker Compose, Maven/npm locks and CI.
- [ ] Establish feature modules, Clean Architecture boundaries, DTO validation, API error envelope, request IDs, configuration/secrets validation, health checks and structured logs.
- [ ] Add Flyway baseline, PostgreSQL test harness, migration checks, unit/integration test patterns and staging deployment.

**Acceptance:** Clean checkout builds and tests in CI; empty database migrates; staging runs with no hardcoded credentials and fails safely on missing secrets.

## 2. Identity and security (depends on 1)

- [ ] Implement owner bootstrap, password hash/reset, Spring Security deny-by-default RBAC and object authorization.
- [ ] Implement signed access JWT validation, rotating hashed refresh tokens, reuse detection, logout/revocation and CSRF protection for cookie endpoints.
- [ ] Implement scoped guest/OTP proof design, rate limits, safe CORS/cookies, audit logs and negative authorization tests.

**Acceptance:** Login/refresh/logout/reset and role boundaries pass browser and integration tests; replayed refresh invalidates its family; one guest cannot read another's booking.

## 3. Events and free-ticket vertical slice (depends on 2)

- [ ] Build event/tier migrations, owner editor/publish/close/archive, public discovery and mobile event/checkout views.
- [ ] Implement idempotent booking, conditional stock writes, ACID free confirmation, separate signed tickets, scoped ticket view/PDF and delivery outbox.
- [ ] Implement owner scanner, manual lookup, atomic single-use check-in and audit trail.
- [ ] Add concurrency, duplicate-key, price-change, cancellation and two-ticket scan tests.

**Acceptance:** Owner publishes an event; guest books two free admissions; each scans once, repeat scan shows original time; simultaneous last-ticket requests never oversell.

## 4. Paid checkout and financial correctness (depends on 3)

- [ ] Implement paid holds, hosted UPI order adapter, order-status polling and explicit retry/uncertain-order handling.
- [ ] Persist verified, deduplicated webhooks; reconcile missed/late captures; confirm and issue under one transaction; expire holds safely.
- [ ] Model payment exceptions, verified refunds/cancellation, settlement references and financial audit.
- [ ] Test duplicate/out-of-order events, amount mismatch, expiry race, extra capture and gateway outage with a simulated provider and sandbox.

**Acceptance:** A closed browser still yields tickets after verified capture; no duplicate charge request or ticket issuance; late sold-out capture enters refund review; money and stock reconcile.

## 5. Recovery and owner operations (depends on 4)

- [ ] Implement OTP recovery, SMS outbox/retries/resend and token-link exchange with private cache controls.
- [ ] Build booking search/export, dashboard, filters, settings and refund records; neutralize spreadsheet formulas.
- [ ] Add report indexes based on measured queries; verify timezone and per-booking financial aggregation.

**Acceptance:** Buyer recovers only own bookings; SMS failure does not hide confirmed tickets; owner export matches filters and amounts are not multiplied by ticket count.

## 6. Hardening, UAT and launch (depends on 5)

- [ ] Complete `Gather/TESTING.md` matrix, mobile/accessibility tests, security review, load and concurrency tests; tune indexes and pools from evidence.
- [ ] Verify backup restore, monitoring/alerts, rollback, key rotation, privacy retention/deletion and provider reconciliation runbook.
- [ ] Rehearse real gate devices/connectivity, client UAT, staged deployment and authorized low-value production booking.

**Acceptance:** No unresolved payment, privacy, oversell or duplicate-entry defects; target latency and availability evidence recorded; client and operational owners sign off.
