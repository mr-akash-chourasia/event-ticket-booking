# Backend structure • Spring Boot

Single Spring Boot application mein packages feature-wise rakho. REST controller input validate kare, service business decision le aur repository PostgreSQL handle kare. Provider calls adapters mein isolate karo. Isse test gateway aur real provider same booking flow use kar sakte hain.

## Proposed paths

Root apps/api. Java sources src/main/java/com/gather/ticketing ke relative hain.

| Path | Main classes and ownership |
|---|---|
| auth/ | SecurityConfig, SessionController, PasswordResetService, OwnerAccess |
| events/ | EventController, EventService, TicketTypeService, BannerStorage |
| bookings/ | BookingController, BookingService, InventoryRepository, HoldExpiryJob |
| payments/ | PaymentGateway, GatewayOrderService, WebhookController, ReconciliationJob, RefundService |
| tickets/ | TicketIssuer, TicketAccessService, QrSigner, TicketPdfService |
| checkin/ | CheckInController, CheckInService, ScanAuditRepository |
| messaging/ | OtpService, SmsClient, OutboxWorker |
| reports/ | DashboardQuery, BookingSearch, CsvExporter, ExcelExporter |
| settings/ | OrganizerSettingsService, BrandingController |
| shared/ | Clock, Money, ApiExceptionHandler, RequestIdFilter |

Har package mein zarurat ke hisaab se controller, DTO, entity, repository aur service rakho. src/main/resources/db/migration mein Flyway scripts, application.yml mein shared settings aur src/test/java mein matching packages. Maven wrapper, Spring Web, Validation, Security, Data JPA, JDBC for conditional writes, PostgreSQL driver, Flyway, Actuator aur Testcontainers use karo.

## BookingService.create ka execution

1. Request normalize karo. Idempotency key claim karo. Duplicate same body par existing booking return karo, different body par conflict.
2. Transaction mein event aur tier lock karo. Published status, sales window, tier ownership, quantity aur expected price verify karo. Enabled OTP proof ko same mobile se bind karo.
3. Booking, price snapshot aur inventory update save karo. Zero amount par TicketIssuer isi transaction mein tickets aur delivery job create kare. Paid order par PENDING aur expiry save karke commit karo.
4. Gateway order create transaction ke bahar karo. Timeout aaye toh stored reference se lookup chalao. Status endpoint order readiness return kare.
5. Webhook worker aur scheduled reconciliation dono PaymentConfirmationService.apply use karein. Booking lock ke andar amount verify, allocation convert, ticket issue aur delivery enqueue karo. Independent broker v1 ke liye required nahi hai.

## Jobs and failure handling

| Proposed cadence | Job | Retry behaviour |
|---|---|---|
| 30 seconds | HoldExpiryJob | Lock pending due records in short batches. Already finalized rows skip karo |
| 2 minutes | ReconciliationJob | Pending, uncertain aur recently expired provider orders fetch karo. Late capture bhi process karo |
| 5 seconds | OutboxWorker | Batch claim, commit, external send, result persist. Worker crash par expired lease reclaim karo |
| Daily | Reconciliation report | Paid amounts, exceptions, refunds aur available settlements compare karo |

Job intervals operational defaults hain. Provider limits aur load test ke baad tune karo. Multiple instances mein row claims aur unique keys use karo. API errors common envelope mein map hon. Logs mein request ID aur internal booking ID rakho.

## Reports

Event timezone mein selected dates ko start-inclusive, end-exclusive UTC range banao. Sales chart confirmed issuance time se group karo. Free counts separately show karo. Revenue captured payments se aur refunded totals verified refunds se lo. Joining one payment to many tickets se amount multiply ho sakta hai, isliye per-booking aggregation pehle karo. Dashboard availability current rahe, historical sales filter clearly label karo.

[Back to master plan](PLANNING.md)
