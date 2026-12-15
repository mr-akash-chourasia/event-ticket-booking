# PostgreSQL data model and transaction plan

UUID primary keys, UTC timestamptz, integer quantities aur BIGINT paise use karo. Display timezone Asia/Kolkata hai. ₹799 ko 79900 store karo. Booking ek event aur ek tier ki quantity represent karti hai. Har admission ke liye separate ticket row hogi.

```mermaid
erDiagram
 EVENTS ||--o{ TICKET_TYPES : offers
 TICKET_TYPES ||--o{ BOOKINGS : reserves
 BOOKINGS ||--o{ PAYMENTS : attempts
 PAYMENTS ||--o{ REFUNDS : tracks
 BOOKINGS ||--o{ TICKETS : issues
 TICKETS ||--o{ SCAN_LOGS : records
 ADMIN_USERS ||--o{ SCAN_LOGS : performs
```

## Migration order and schema

All tables include id and created_at unless a natural key is specified. FK references use matching UUID types. Each migration below is a planned Flyway script.

| Migration | Tables and essential fields |
|---|---|
| V1__identity.sql | admin_users(email unique, password_hash, role, active), sessions(subject_id, scope, token_hash, expires_at), reset_tokens(admin_id, digest, expires_at, used_at), settings(brand, timezone, checkout_otp, template_id) |
| V2__events.sql | events(slug unique, title, description, category, banner_key, venue, address, map_url, starts_at, ends_at, sales_start, sales_end, status, deleted_at, version), ticket_types(event_id FK, name, price_paise, capacity, held, allocated, max_per_booking, description) |
| V3__bookings.sql | bookings(code unique, ticket_type_id FK, buyer_name, mobile, local_address, consent_version, consent_at, quantity, unit_paise, total_paise, status, hold_until, confirmed_at, allocation_state), request_keys(scope, key, request_hash, booking_id) |
| V4__payments.sql | gateway_orders(booking_id FK, merchant_ref unique, provider_order_id unique, state), payments(order_id FK, provider_payment_id unique, amount_paise, currency, status, paid_at, settlement_ref, settlement_status), webhook_events(provider, event_key, payload_digest, normalized_data, state, received_at), refunds(payment_id FK, provider_ref unique, amount_paise, status, reason, recorded_by) |
| V5__tickets.sql | tickets(booking_id FK, ordinal, code unique, nonce unique, key_version, status, checked_in_at, checked_in_by FK), ticket_links(booking_id FK, token_hash unique, expires_at, revoked_at), scan_logs(ticket_id nullable FK, event_id FK, operator_id FK, method, result, scanned_at, request_key) |
| V6__operations.sql | otp_challenges(mobile, purpose, digest, expires_at, attempts, consumed_at), outbox(dedupe_key unique, kind, entity_id, state, attempts, next_run_at, lease_until, provider_ref), audit_log(actor_id, action, entity_id, reason, occurred_at) |

Payments relate to bookings via gateway_orders. Event comes from ticket_types. Anonymous recovery uses scope-limited sessions. Index foreign keys used in joins. Keep financial and scan history on archive.

## Constraints and indexes

- CHECK quantity > 0, prices >= 0, max_per_booking > 0, held >= 0, allocated >= 0 and held + allocated <= capacity. Validate sales_start < sales_end and starts_at < ends_at.
- Unique (event_id, name) on tiers, (booking_id, ordinal) on tickets, (provider, event_key) on webhooks, (scope, key) on request keys and (operator_id, request_key) on scans.
- Partial unique index on scan_logs(ticket_id) where result = 'VALID'. Partial index on bookings(hold_until) where status = 'PENDING'. Add bookings(mobile, created_at), events(status, sales_end), outbox(state, next_run_at).
- Prevent a second winning payment per booking using one confirmation record per booking, e.g. booking_confirmations(booking_id PK, payment_id UNIQUE nullable, confirmed_at) in V4. Free confirmations have null payment_id. Preserve extra captures for review.

## Atomic stock hold

Application transaction mein event, phir tier, phir existing booking, phir ticket lock karo jab relevant ho. Sab writers same order follow karein. Initial read se IDs resolve karke locks ke baad current state recheck karo.

```sql
UPDATE ticket_types
SET held = held + :qty
WHERE id = :tier_id
  AND :qty BETWEEN 1 AND max_per_booking
  AND held + allocated + :qty <= capacity
RETURNING id, price_paise;
```

Zero rows par conflict return karo. Success par same transaction mein PENDING booking insert karo. Booking insert fail ho toh hold bhi rollback hoga. External network calls transaction ke baad karo.

| Transition | held | allocated | allocation_state |
|---|---:|---:|---|
| Paid reservation | +q | 0 | HELD |
| Capture during active hold | −q | +q | ALLOCATED |
| Expire or terminal unpaid failure | −q | 0 | RELEASED |
| Free or late capture with fresh capacity | 0 | +q | ALLOCATED |
| Late capture without capacity | 0 | 0 | RELEASED |
| Cancel confirmed booking under proposed no-resale policy | 0 | 0 | BLOCKED |

Allocation state guard ke bina counter update mat karo. Expired but still HELD row par pehle hold settle karo. BLOCKED quantity allocated counter mein reserved rahegi. Dashboard cancelled aur active sales separately count kare. Daily audit mein held ko HELD quantity se aur allocated ko ALLOCATED + BLOCKED quantity se reconcile karo. Mismatch par alert aur affected tier investigation karo.

## Migration verification

Clean database aur previous release snapshot dono par migrations run karo. ORM schema validation enable karo. Applied scripts edit karne ki jagah next migration add karo. Large changes ke liye nullable field → backfill → validate → constraint ka order rakho.

[Back to master plan](PLANNING.md)
