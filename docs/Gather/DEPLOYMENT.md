# Development, staging and production

## Proposed topology

```mermaid
flowchart TD
 B["Guest or owner browser"] --> W["Vercel • React"]
 B --> A["Railway • Spring Boot"]
 A --> D["Private PostgreSQL"]
 A --> S["Banner storage"]
 A --> M["SMS provider"]
 A --> P["Payment gateway"]
 P --> A
```

Production example book.clientdomain.com serves React and api-book.clientdomain.com serves /api/v1. Frontend and API should use matching parent domains for cookie flows. Staging gets separate subdomains, DB, object prefix, provider test account and signing keys.

## Local setup after scaffolding

Proposed baseline Java 21, Maven wrapper, Node LTS pinned in repo, npm lockfile and Docker Compose. These are planned commands for the future project. Run each block from repository root in its own terminal.

```bash
docker compose -f infra/compose.dev.yml up -d postgres
```

```bash
cd apps/api
./mvnw spring-boot:run -Dspring-boot.run.profiles=local
```

```bash
cd apps/web
npm ci
npm run dev
```

Local web http://localhost:5173, API http://localhost:8080. Use simulated payment and SMS adapters with deterministic success, timeout and failure fixtures. Seed development only. Confirm home, owner login and one free booking before wiring sandbox providers.

## Configuration inventory

| Location | Proposed keys | Purpose |
|---|---|---|
| Web build | VITE_API_BASE_URL | Public API base including /api/v1 |
| API | WEB_ORIGIN, PUBLIC_WEB_URL, APP_TIME_ZONE, HOLD_MINUTES | Browser access, ticket links, local display and expiry |
| API secrets | SPRING_DATASOURCE_URL, SPRING_DATASOURCE_USERNAME, SPRING_DATASOURCE_PASSWORD | JDBC connection over private network |
| API secrets | PAYMENT_KEY_ID, PAYMENT_SECRET, PAYMENT_WEBHOOK_SECRET | Order creation and separate webhook authentication |
| API secrets | QR_SIGNING_KEYS, QR_ACTIVE_VERSION, DELIVERY_ENCRYPTION_KEY | Ticket validation and queued payload protection |
| API secrets | SMS_API_KEY, SMS_SENDER, OTP_TEMPLATE_ID, TICKET_TEMPLATE_ID, RESET_TEMPLATE_ID | OTP, ticket and account recovery |
| Storage | STORAGE_BUCKET, STORAGE_REGION, STORAGE_ENDPOINT, provider credentials | Banner upload and read access |

Commit example keys with empty values only. Activate production profile explicitly and fail startup when essential configuration is missing. Use a production-capable service plan with tested backup and availability settings.

## CI/CD flow

1. Pull request runs npm ci, type checks, lint, frontend tests and production build. Backend runs ./mvnw verify against temporary PostgreSQL. Apply Flyway on empty and previous schema fixtures.
2. Merge builds a tagged API image and versioned web build from the same commit. Deploy staging schema first, then API and web. Configure SPA fallback so direct event links and payment returns survive refresh.
3. Register exact HTTPS webhook path /api/v1/webhooks/payments/{provider} with selected provider. Test sandbox signature, duplicate delivery, order reconciliation and real phone camera. Restrict staging customer messages to test recipients.
4. After UAT, record current versions, take backup, run additive migrations once, release compatible API, verify readiness, then release web. Validate allowed origins, TLS, health route and authorized low-value live booking.
5. If errors rise, pause new checkouts, keep webhook processing and existing ticket reads available, restore last compatible app versions and reconcile missed events. For schema issues prefer forward repair. Restore data to isolated DB first and compare provider transactions before cutover.

## Operations

Expose minimal liveness and readiness probes. Alert on check-in failures, sustained latency, old pending captures, refund-review backlog, failed SMS and missed backups. Schedule daily encrypted backups, verify restore before launch and assign incident owner. Event-day rehearsal includes extra connection, charged scanner phones, operator login, test QR and backup manual lookup. Record last known good build and support contact.

[Back to master plan](PLANNING.md)
