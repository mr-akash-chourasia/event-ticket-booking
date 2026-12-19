# Requirements and Acceptance Criteria

## Customer journey

Published upcoming events appear in a responsive listing. A customer opens details, selects ticket type and quantity, enters full name, a ten-digit Indian mobile number and address, reviews the order, and proceeds to a gateway UPI checkout. Payment success is displayed only after backend verification. The customer can then view and download each ticket and use a secure link to revisit bookings. No registration or OTP is used.

## Admin journey

An authenticated admin creates and publishes events, manages capacity and sales windows, reviews paid and pending bookings, exports bookings/attendees/reports, scans each ticket at the venue, and sees real revenue and check-in counts. Soft-deleted events stay available for historical bookings and reports.

## State rules

- Event: draft, published, unpublished, soft-deleted. Public APIs return only published, non-deleted events within suitable visibility rules.
- Booking: reserved, payment_pending, paid, expired, failed, cancelled, refunded.
- Payment: created, pending, captured, failed, refunded. Gateway references are unique where provided.
- Ticket: valid, checked_in, cancelled, refunded. A ticket becomes valid only after confirmed payment.
- Reservation expiry is explicit. Expired holds release inventory once and cannot issue tickets later without a fresh reservation.

## Nonfunctional criteria

Server-side input validation, authorization, idempotency, atomic capacity changes, audit-friendly timestamps, pagination, accessible forms, mobile-first layouts, safe error messages, and a responsive black/gold design are MVP requirements. Caching, queues, advanced analytics, multiple owners, SMS, OTP, and customer accounts are outside the initial release.

## Open business inputs

Confirm maximum tickets per order, refund/cancellation policy, organizer timezone (default Asia/Kolkata), address requirement and retention period, tax/fee display rules, ticket transfer policy, and whether bookings need customer email. Until confirmed, do not assume taxes or collect email.
