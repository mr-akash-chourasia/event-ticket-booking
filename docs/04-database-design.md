# MongoDB Data Design

All IDs are ObjectId, timestamps are UTC Dates, money is integer paise, and quantities are positive integers. Mongoose validation is paired with database indexes and atomic updates. Examples below are illustrative, not seed data.

## Admin

`email` required, normalized lowercase and unique; `passwordHash` required; `name` required; `isActive` Boolean; `createdAt`, `updatedAt`. Never return `passwordHash`. Example: `{ email: "owner@example.com", name: "Owner", isActive: true }`.

## Event

`title`, `description`, `venue`, `startsAt`, `endsAt`, `salesStartAt`, `salesEndAt`, `status`, `imageUrl`, `imagePublicId`, `deletedAt`, `createdBy`, timestamps. Validate chronological order and status enum. Index `{status:1, startsAt:1, deletedAt:1}` and text/search index as appropriate. Example: `{ title:"Music Festival", status:"published", venue:"City Center", startsAt:"2027-04-25T12:30:00Z" }`.

## TicketType

`eventId` required ref Event; `name`, `pricePaise`, `capacity`, `reserved`, `sold`, `isActive`, timestamps. All counts are nonnegative; `reserved + sold <= capacity`. Unique `{eventId:1,name:1}`. Example: `{ eventId:"…", name:"General", pricePaise:29900, capacity:100, reserved:0, sold:0 }`. Capacity reservations use a conditional atomic update requiring enough remaining units.

## Booking

`eventId`, `customerName`, `mobile`, `address`, `items:[{ticketTypeId,quantity,unitPricePaise}]`, `amountPaise`, `status`, `expiresAt`, `accessTokenHash`, `paymentId`, timestamps. Validate Indian mobile digits, item count, quantity and amount from server-side prices. Index `{eventId:1,createdAt:-1}`, `{status:1,expiresAt:1}`, and unique `accessTokenHash`. Example: `{ customerName:"Rahul Sharma", mobile:"9876543210", amountPaise:59800, status:"reserved" }`. Encrypt sensitive fields if operationally feasible and restrict admin projections.

## Payment

`bookingId` required ref Booking; `provider`, `providerOrderId`, `providerPaymentId`, `amountPaise`, `status`, `lastWebhookEventId`, timestamps. Unique provider order/payment references with partial indexes for nullable fields; unique `{bookingId:1,providerOrderId:1}`. Store no card/UPI credentials. Example: `{ provider:"razorpay", providerOrderId:"order_…", amountPaise:59800, status:"created" }`. A separate processed webhook event ID record or unique event index is needed for reliable replay deduplication.

## Ticket

`bookingId`, `eventId`, `ticketTypeId`, `ticketCode`, `qrTokenHash`, `status`, `checkedInAt`, timestamps. Unique `ticketCode` and `qrTokenHash`; index `{bookingId:1}` and `{eventId:1,status:1}`. Example: `{ ticketCode:"HOL-…", qrTokenHash:"sha256…", status:"valid" }`. QR contains an opaque random token, never personal data. Store only its hash; use a cryptographically secure generator.

## Relationships and inventory

Event has many TicketTypes and Bookings. Booking has many Tickets and Payment attempts. Ticket references one Booking, Event and TicketType. Admin creates Events. Use a MongoDB transaction where available for reservation, booking creation, paid conversion and ticket issuance. For each ticket type, conditionally increment `reserved` only if `capacity - sold - reserved >= requested`. Paid conversion decrements `reserved` and increments `sold` exactly once. Expiry decrements `reserved` exactly once. The gateway call happens outside the database transaction; failures reconcile the hold and booking state. Verify Atlas transaction support and index creation in the chosen deployment tier before implementation.
