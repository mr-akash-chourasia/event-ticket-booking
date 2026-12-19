# Troubleshooting Guide

| Symptom | Likely cause | Check |
|---|---|---|
| Public page refresh returns 404 | SPA fallback missing | Client project rewrite rules |
| Browser CORS/cookie error | Origin, credentials or SameSite mismatch | Exact client/API domains and cookie settings |
| API cannot connect to Atlas | URI, user, network access or connection reuse | Server env, Atlas access and logs without secrets |
| Webhook signature fails | Parsed body or wrong secret | Raw request bytes and matching gateway endpoint secret |
| Booking remains pending after payment | Missing/delayed webhook or failed reconciliation | Gateway order/payment status and webhook delivery |
| Duplicate ticket attempt | Non-idempotent paid transition | Unique event/payment indexes and transaction condition |
| Oversold ticket type | Non-atomic capacity update | Conditional inventory update and transaction boundaries |
| QR scans twice | Read-then-write race | Conditional `valid -> checked_in` update |
| Wrong ticket shown to customer | Guessable/unscoped lookup | Booking access-token verification on every ticket endpoint |
| PDF download fails in function | Memory/duration/output issue | Function logs, PDF size and streaming behavior |
| Event times appear shifted | UTC/local conversion mismatch | Store UTC and render organizer timezone explicitly |

When diagnosing a production issue, redact customer data and credentials from shared logs. Reconcile payment state with the gateway before changing booking or ticket records manually.
