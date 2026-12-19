# Holamigoss — Project Overview

Holamigoss is a single-business event ticket booking system with two roles: an event owner/admin and a customer. The initial audience is about 150 total users; concurrent capacity must be measured, not inferred from that number. The interface uses a black, charcoal, and gold design inspired by the supplied admin and customer journey images. All visible branding, page titles, PDF tickets, and email-free booking screens use **Holamigoss**.

## MVP scope

- Admin: login, dashboard, event creation and management, bookings, QR check-in, attendees, and reports.
- Customer: public event listing, details, booking form, UPI-compatible gateway checkout, payment outcome, QR ticket, PDF download, and booking lookup.
- Customers have no account, login, or OTP step. A booking lookup must therefore use an unguessable access token delivered on the success page and included in the downloaded ticket URL or receipt. A phone number alone must never disclose bookings.
- One ticket document and one unique QR credential are created per paid ticket.
- Only server-verified payments issue valid tickets.

## Delivery boundary

This is an implementation plan, not application code. Each phase is independently reviewable. Phase 1 begins only after approval. The screenshots are visual references, not specifications for fake data, static QR codes, or client-side payment confirmation.

## Decisions to confirm before payment work

The owner must supply a gateway account with UPI enabled, merchant KYC and bank settlement details, and a public support/refund policy. Confirm whether the gateway is Razorpay or Cashfree. Razorpay is the proposed default; Cashfree can use the same internal payment interface if its account terms suit the owner. Confirm the business name and contact details to display on receipts, ticket cancellation/refund rules, and the exact data retention period.
