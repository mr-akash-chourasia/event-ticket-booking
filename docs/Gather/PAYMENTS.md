# Payments • UPI, settlement and refund handling

Client-owned merchant account use karo. Razorpay hosted checkout initial candidate hai. Final choice client onboarding, supported UPI flows, fees, refund process aur settlement reporting test karne ke baad karo. Mobile UPI intent aur desktop dynamic payment QR baseline hain. Payment QR gateway generate karega. Entry QR booking confirm hone ke baad application issue karegi.

## Successful order

```mermaid
sequenceDiagram
 participant C as Customer
 participant A as Spring Boot
 participant D as PostgreSQL
 participant P as Gateway
 C->>A: Request 2 General tickets
 A->>D: Hold 2 and save pending booking
 A->>P: Create order for 159800 paise
 P-->>A: Order reference
 A-->>C: Hosted checkout details
 C->>P: Pay via UPI
 P->>A: Signed payment event
 A->>D: Persist verified event
 A-->>P: Acknowledge receipt
 A->>D: Confirm booking and issue 2 tickets
 C->>A: Request latest status
 A-->>C: Confirmed and tickets available
```

## State transitions

- PENDING → CONFIRMED on verified capture. Zero-price booking directly CONFIRMED under inventory transaction.
- PENDING → EXPIRED after hold deadline or FAILED on definitive unpaid closure. One failed attempt can leave the order PENDING while another valid attempt is possible.
- EXPIRED or FAILED → CONFIRMED only after late capture verification and fresh stock allocation. If unavailable, transition to REFUND_REVIEW.
- CONFIRMED → CANCELLED immediately disables admission. Confirmed cancellation and verified refund are separate records. CANCELLED or REFUND_REVIEW → REFUNDED on verified full refund. Direct verified full refund also invalidates all tickets.
- Extra successful payment on an already confirmed booking creates a separate payment exception for refund review. Preserve first valid tickets and original winning payment.

## Webhook and reconciliation algorithm

1. Read original request bytes. Apply selected gateway signature procedure, resolve provider account and reject invalid requests. Save a deduplicated event with a durable processing state before returning success. Retry persistence failure through gateway redelivery.
2. Match order and merchant reference. Check captured status, exact expected amount and currency. Unexpected data goes to review. Deduplicate both provider event and payment identifiers.
3. Under locks, inspect existing confirmation, hold deadline, cancellation and refund state. Resolve expiry using database time. If eligible, confirm, update inventory, create N tickets and enqueue delivery in one commit. Never reopen cancelled or refunded admission after a delayed event.
4. Failed processing remains retryable. For missing events, fetch gateway status from backend. Use the same confirmation service for both inputs. Old failed events cannot reverse a captured payment.
5. On an uncertain order-create response, resolve the merchant reference before creating another order. If the provider cannot resolve it, queue manual review. Prevent a second charge while status is uncertain.

## Organizer runbook

| Customer report | Owner action |
|---|---|
| Amount debited, no QR | Find booking, inspect gateway reference, reconcile capture and allocation. Resend only after confirmation |
| SMS missing | Verify delivery state and resend the existing tickets |
| Paid after sellout | Open refund review, contact buyer, process refund through gateway, record provider reference |
| Wants cancellation | Apply agreed policy. For used or partially used groups, require owner review before changes |
| Payout missing | Compare captured amount, fees, refunds, net credit, settlement ID and bank entry. Flag unresolved references |

V1 assumes whole-booking refunds. Owner records a refund request with reason and unique provider reference. Keep pending until verified by provider event, lookup or documented gateway evidence. When settlement data is unavailable display Unknown. Daily report groups paid sales by capture date, refunds by refund date and payouts by settlement date. Settlement timing depends on the merchant agreement.

[Back to master plan](PLANNING.md)
