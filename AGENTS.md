# Engineering instructions

## Source of truth and scope

- Read `docs/Gather/PLANNING.md` and the relevant companion documents before changing behavior. Read `docs/DECISIONS.md` for superseding decisions and `docs/IMPLEMENTATION_STATUS.md` for actual progress. Existing Gather documents are a draft PRD, not evidence of implemented features.
- JWT access and refresh token authentication is the updated requirement. Where Gather documents specify server login sessions, follow `docs/DECISIONS.md` and update contracts and tests together.
- Keep a modular monolith: one Spring Boot API and one React application, with feature ownership and explicit boundaries. Do not introduce microservices or a message broker without a measured need and a recorded decision.

## Architecture and code quality

- Apply SOLID principles and Clean Architecture: domain rules depend on neither controllers, persistence, provider SDKs nor UI; application services orchestrate use cases; adapters implement ports. Use interfaces at genuine external or variable boundaries, not for every class.
- Choose design patterns deliberately: repository and adapter for persistence/providers, strategy for payment and messaging providers, outbox for reliable external delivery, and state machines for booking/payment/ticket transitions. Avoid pattern boilerplate without a use case.
- Preserve ACID properties for inventory, booking confirmation, ticket issuance and check-in. State transaction boundaries explicitly; never call providers inside a database transaction. Use idempotency keys, constraints and conditional writes for concurrency.
- Use global exception handling with a stable, safe API error envelope and request ID. Log structured operational events and keep an audit trail for privileged and financial actions. Never log tokens, credentials, OTPs, QR payloads or buyer private data.
- Document every Java class, interface and method with JavaDoc, including public contracts and non-obvious invariants. Document frontend components, hooks and functions with TSDoc. Keep documentation current with behavior.

## Security, data and performance

- Implement Spring Security with deny-by-default RBAC and object-level authorization. Access JWTs must be short lived and validated for signature, issuer, audience, expiry and token type. Rotate refresh tokens, store only hashes, detect reuse, revoke token families on reuse/logout/password reset, and keep refresh tokens in Secure HttpOnly cookies. Define CSRF protection for cookie-authenticated refresh/logout endpoints. Do not put access tokens in persistent browser storage.
- Use parameterized queries, input validation, output encoding, upload controls, rate limits, least-privilege database/provider credentials, TLS, strict CORS and safe private-response cache headers. No hardcoded credentials, signing keys or production customer data; use environment secret management and empty example values.
- Use Flyway migrations and PostgreSQL constraints/indexes for invariants and high-volume access paths. Verify plans with `EXPLAIN` on representative data before adding speculative indexes. Store money as integer paise and timestamps in UTC.
- Add meaningful unit tests for domain decisions and integration tests against PostgreSQL for transactions, security, concurrency and provider boundaries. Cover replay, expiry and failure paths. Run lint, type checks, build and tests in CI.
- Measure page, API and scan latency against `docs/Gather/TESTING.md`; profile before optimizing. Bound pagination, batch jobs and retries; avoid N+1 queries and unbounded exports.

## Token-efficient Codex workflow

- First inspect the smallest relevant files with `rg --files` and targeted `rg`; avoid repeatedly loading all docs or generated output. Reuse findings already in context.
- Make focused, dependency-ordered edits. Keep status and decisions updated when scope or architecture changes. Run the narrowest meaningful verification, then report changed files, evidence and unresolved risks concisely.
- Do not treat a proposed checklist as completed without code, tests or observed staging evidence.
