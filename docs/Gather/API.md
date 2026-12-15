# REST API contract • v1

Base path /api/v1. JSON camelCase, UUID identifiers, ISO timestamps with offsets, INR amount in paise. Examples mein IDs shortened hain. Public reads anonymous hain. Booking/status reads require a scoped guest session. Owner operations require an authenticated owner. Unsafe browser requests include CSRF token. Provider webhook has separate signature verification.

## Public endpoints

| Method and relative path | Input → output |
|---|---|
| GET /events | category, page, size → published events and minimum price |
| GET /events/{slug} | Event, salesState, ticketTypes with id, unitPaise, available, maxPerBooking |
| POST /guest/session | Start scoped browser session, return CSRF token and checkout settings |
| POST /otp/start | mobile, purpose CHECKOUT or RECOVERY → challengeId and resendAfterSeconds |
| POST /otp/verify | challengeId, code → short-lived proof bound to session and purpose |
| POST /bookings | Idempotency-Key and booking body → booking, hold expiry and payment state |
| GET /bookings/{id}/status | Owning session → status, paymentState, retryAllowed, order details when ready |
| POST /bookings/{id}/retry | Same active hold and fresh attempt key → reusable gateway order or processing |
| POST /ticket-links/exchange | Opaque token in body → scoped ticket session and bookingId |
| GET /me/bookings | Verified recovery session → matching masked booking list |
| GET /bookings/{id}/tickets | Authorized session → ticket codes, QR images and current validity |
| GET /bookings/{id}/tickets.pdf | Authorized session → private PDF, one page per admission |
| POST /webhooks/payments/{provider} | Provider event → durable receipt acknowledgement |

## Example checkout

Send POST /bookings with Idempotency-Key generated once per confirmed order. Add otpProof when checkout verification is enabled.

```json
{
  "eventId": "ev1",
  "ticketTypeId": "general1",
  "quantity": 2,
  "expectedUnitPaise": 79900,
  "buyer": {"name": "Aditi Sharma", "mobile": "+919876543210", "localAddress": "Vijay Nagar, Indore"},
  "consentVersion": "v1"
}
```

```json
{
  "bookingId": "bk1",
  "status": "PENDING",
  "paymentState": "CREATING_ORDER",
  "totalPaise": 159800,
  "currency": "INR",
  "holdUntil": "2027-01-16T17:10:00+05:30"
}
```

201 for creation, 200 for same-key replay with current state. Free bookings return CONFIRMED, paymentState FREE and null holdUntil. On paid checkout wait for READY and hosted order reference. Browser redirects never authorize issue.

## Auth and owner operations

| Path | Operation |
|---|---|
| /auth/session | GET current session and CSRF, POST login, DELETE logout |
| /auth/reset/request, /auth/reset/confirm | POST reset request or consume one-time reset token |
| /admin/events | GET filtered list, POST draft |
| /admin/events/{id} | GET detail, PATCH versioned edits, DELETE archive |
| /admin/events/{id}/duplicate, /publish, /unpublish, /close | POST each action under the event ID |
| /admin/events/{id}/banner | POST multipart image → storage key |
| /admin/events/{id}/tiers | GET tiers, POST new tier. PATCH /admin/events/{id}/tiers/{tierId} for edits |
| /admin/dashboard | GET eventId, from, to → totals, chart, payment and available settlement summary |
| /admin/bookings, /admin/bookings/export | GET q, eventId, typeId, status, checkIn, from, to, page, size. Export all matching rows with format csv or xlsx |
| /admin/bookings/{id} | GET detail including payment attempts, delivery and individual entries |
| /admin/bookings/{id}/resend, /cancel, /refunds | POST action under booking ID with unique request key, reason and provider reference where applicable |
| /admin/check-ins | POST eventId + qrToken or owner-selected ticketId, Idempotency-Key → check-in result |
| /admin/settings | GET or PATCH allowed branding, profile and template fields |

## Error and scanner contract

```json
{"code":"PRICE_CHANGED","message":"Review the updated price","requestId":"req42","unitPaise":84900}
```

400 malformed input, 401 expired session, 403 denied permission, 404 unknown or inaccessible guest resource, 409 stock/price/version conflict, 422 field error, 429 throttled, 503 temporary dependency issue. Paginated responses return items, page, size, total. Default 25, max 100.

Successful scan requests return HTTP 200 with result VALID, ALREADY_USED, WRONG_EVENT, INVALID, CANCELLED or UNCONFIRMED. VALID returns name, tier, ticketCode, checkedInAt. ALREADY_USED returns first checkedInAt. Technical failure keeps the operator on the retry screen.

[Back to master plan](PLANNING.md)
