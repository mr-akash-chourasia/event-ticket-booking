# Proposed repository structure

This is the target layout. Phase 1 has created the API/web foundations and CI; later feature paths remain planned. Feature modules own their controllers, use cases, domain model and persistence adapters. Cross-module calls use application contracts, not another module's tables or repositories.

```text
event-ticket-booking/
├── AGENTS.md
├── apps/
│   ├── api/
│   │   ├── pom.xml
│   │   └── src/
│   │       ├── main/java/com/gather/ticketing/
│   │       │   ├── auth/        # JWT, refresh, RBAC, OTP, reset
│   │       │   ├── events/      # catalog, tiers, publication
│   │       │   ├── bookings/    # holds, inventory, idempotency
│   │       │   ├── payments/    # gateway ports/adapters, webhook, reconciliation
│   │       │   ├── tickets/     # issuance, QR, PDF, scoped access
│   │       │   ├── checkin/     # scan decisions and atomic entry
│   │       │   ├── messaging/   # SMS adapter and outbox
│   │       │   ├── reports/     # dashboard and export queries
│   │       │   ├── settings/    # organizer configuration
│   │       │   └── shared/      # errors, clock, money, observability
│   │       ├── main/resources/db/migration/  # immutable Flyway scripts
│   │       └── test/java/com/gather/ticketing/ # matching feature tests
│   └── web/
│       ├── package.json, package-lock.json
│       └── src/
│           ├── app/            # routing, providers, auth state
│           ├── features/       # events, checkout, tickets, admin, scanner
│           ├── layouts/        # public and owner shells
│           ├── components/     # accessible shared controls
│           ├── lib/            # API client, currency, dates, errors
│           └── styles/         # tokens and global styles
├── infra/                    # local compose and deployment definitions
├── docs/
│   ├── Gather/               # source draft PRD and UI directions
│   ├── DECISIONS.md
│   ├── IMPLEMENTATION_PHASES.md
│   ├── IMPLEMENTATION_STATUS.md
│   └── PROJECT_STRUCTURE.md
└── .github/workflows/         # CI and deployment gates
```

## Module layering

Within each API feature, use `domain/` for invariants and state transitions, `application/` for use cases and ports, and `adapter/` for HTTP, JPA and provider implementations when complexity warrants it. Dependencies point inward. Keep transaction management in application services and database-specific concurrency primitives in adapters; domain code must not require Spring or JPA. Shared code stays small and generic. React features own screen state and API hooks; common components contain no booking or payment rules.

Index and migration ownership follows the data-owning feature. The database remains shared by the modular monolith, but access across modules goes through explicit contracts. Use contract tests for gateway/SMS adapters and integration tests for transaction boundaries.
