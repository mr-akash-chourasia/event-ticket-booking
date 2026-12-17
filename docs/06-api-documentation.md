# REST API Plan

Base path `/api/v1`. JSON responses use `{ data, error }`; errors use `{ error:{ code, message } }`. List endpoints return `{ data:[...], pagination:{ page, limit, total } }`. Require request validation and consistent status codes: 400 malformed, 401 unauthenticated, 403 unauthorized, 404 absent/inaccessible, 409 state or capacity conflict, 429 rate limited, 500 unexpected. Never include secrets, password hashes, QR raw tokens in list responses, or gateway credentials.

## Public

| Method | Path | Purpose | Input | Success |
|---|---|---|---|---|
| GET | `/events` | Published events | `page,limit,search,date` query | Event summaries |
| GET | `/events/:id` | Event and ticket types | Event ID | Event detail and availability |
| POST | `/bookings` | Reserve and create booking | `{eventId,customerName,mobile,address,items:[{ticketTypeId,quantity}]}` | 201 booking ID, expiry, amount, access token |
| GET | `/bookings/:id/status` | Poll payment outcome | Booking ID plus access token | Booking/payment state |
| GET | `/bookings/:id` | Secure booking lookup | Booking ID plus access token | Booking and ticket summaries |
| GET | `/bookings/:id/tickets/:ticketId` | Ticket detail | Access token | Ticket and QR payload |
| GET | `/bookings/:id/tickets/:ticketId/pdf` | Download PDF | Access token | `application/pdf` |

The access token should be passed in an authorization header where practical; avoid logging it or placing it in analytics URLs. For revisit access, use a secure opaque link whose possession grants access and is clearly treated as sensitive. Rate-limit lookup endpoints.

## Admin

| Method | Path | Purpose | Input | Success |
|---|---|---|---|---|
| POST | `/admin/login` | Authenticate | `{email,password}` | Session cookie and admin profile |
| POST | `/admin/logout` | End session | Cookie | 204 |
| GET | `/admin/me` | Current admin | Cookie | Profile |
| GET | `/admin/dashboard` | Counts, revenue trend, recent bookings | Date range | Metrics |
| POST | `/admin/events` | Create draft event | Event fields and ticket types | 201 event |
| GET | `/admin/events` | List all event states | Search, status, page | Event list |
| GET | `/admin/events/:id` | Event detail | ID | Event |
| PATCH | `/admin/events/:id` | Edit event | Allowed fields | Event |
| DELETE | `/admin/events/:id` | Soft delete | ID | 204 |
| PATCH | `/admin/events/:id/status` | Publish/unpublish | `{status}` | Event |
| POST | `/admin/events/:id/image` | Upload banner | Validated multipart image | Image URL |
| GET | `/admin/bookings` | Paginated bookings | Filters | Bookings |
| GET | `/admin/bookings/:id` | Booking detail | ID | Booking |
| GET | `/admin/bookings/export` | CSV | Filters | CSV file |
| GET | `/admin/attendees` | Ticket/attendee list | Filters | Attendees |
| GET | `/admin/attendees/export` | CSV | Filters | CSV file |
| GET | `/admin/reports` | Aggregated performance | Date range, event | Metrics |
| GET | `/admin/reports/export` | CSV | Filters | CSV file |
| POST | `/admin/check-ins` | Verify and check in | `{qrToken,eventId}` | Ticket outcome |

All admin endpoints except login require the admin session. Validate event date order, nonnegative prices/capacities, file MIME/size, pagination bounds, and report dates. CSV cells must be escaped to avoid spreadsheet formula injection.

## Payment and webhook

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/payments/orders` | Booking access token | Create/retrieve gateway order for unexpired hold |
| POST | `/payments/reconcile` | Booking access token | Ask backend to verify gateway result |
| POST | `/webhooks/razorpay` | Verified gateway signature | Idempotent payment/refund event processing |

Example booking request: `{ "eventId":"<id>", "customerName":"Rahul Sharma", "mobile":"9876543210", "address":"Delhi", "items":[{"ticketTypeId":"<id>","quantity":2}] }`. Example success: `{ "data":{ "bookingId":"<id>", "amountPaise":59800, "expiresAt":"2027-04-01T10:15:00Z", "accessToken":"<opaque-secret>" } }`. Example conflict: `{ "error":{ "code":"SOLD_OUT", "message":"Requested tickets are unavailable" } }`. The server computes all prices; client totals are display-only. Webhook signature validation must use the raw request body before JSON parsing and return a successful acknowledgement for already processed event IDs.
