# Copy-paste Codex Prompts

Use one prompt at a time. In every phase, inspect only relevant existing files, preserve unrelated work, use JavaScript, keep Holamigoss branding, and stop at that phase. Do not implement customer accounts or OTP. The phase requester decides whether to run verification; these prompts do not authorize deployment.

## Phase 0 — Architecture approval

> Review `docs/01-project-overview.md` through `docs/13-phase-wise-implementation.md` for Holamigoss. Identify unresolved business decisions and contradictions with the supplied visual references. Update only the relevant blueprint files after decisions are provided. Do not write application code. Return a concise approval checklist.

## Phase 1 — Setup

> Implement only Phase 1 of `docs/13-phase-wise-implementation.md`. Set up a JavaScript MERN monorepo with Vite React client, Express API exported for Vercel Functions, MongoDB Atlas connection reuse, Tailwind, `.env.example`, `.gitignore`, and the minimum required package/config files. Keep secrets server-side and the visible app name Holamigoss. Do not implement feature pages or deploy. Report files changed and configuration values the owner must provide.

## Phase 2 — Design system

> Implement only Phase 2. Build responsive black/charcoal/gold styles and reusable buttons, inputs, cards, loading/error states, public layout and admin layout based on the supplied references. Use Holamigoss branding. Keep business data out of these components. Do not implement authentication, events or payment logic.

## Phase 3 — Admin login

> Implement only Phase 3. Add a provisioned admin model, bcrypt password check, rate-limited login, short-lived JWT in a secure HttpOnly cookie, logout, current-admin endpoint, protected admin routes and login UI. Do not add public admin registration or customer login. Preserve existing routing and styles.

## Phase 4 — Dashboard

> Implement only Phase 4. Add dashboard API aggregation and admin page for total events, paid tickets, captured revenue, checked-in tickets, revenue trend and recent bookings. Use real database data with empty states and a date filter. Never hardcode screenshot values. Do not alter booking state rules.

## Phase 5 — Event management

> Implement only Phase 5. Add Event and TicketType models, validated admin create/list/detail/update/soft-delete/publish endpoints, Cloudinary banner upload and the corresponding create/manage UI. Enforce event date and sales-window order, nonnegative price and capacity, and protect historical booking references. Do not implement public checkout.

## Phase 6 — Public events

> Implement only Phase 6. Add paginated published-event listing and event-detail APIs plus responsive public pages. Show event image, description, date/time, venue, ticket prices and current availability. Add search/filter UI within the documented API. Hide drafts, soft-deleted events and inactive ticket types. Do not implement booking yet.

## Phase 7 — Booking form

> Implement only Phase 7. Create the customer booking form and order summary with name, ten-digit Indian mobile, address, ticket type and quantity. Validate input and handle mobile/desktop states. Show server-provided prices and clear errors. Do not create a payment success state or issue tickets.

## Phase 8 — Inventory and booking

> Implement only Phase 8. Add Booking model, booking creation/status/detail endpoints, opaque access token handling, conditional atomic capacity reservation and expiry release. Support multiple ticket types without partial holds, compute prices server-side, and make retries safe. No payment gateway or valid tickets yet. Preserve the no-login customer flow.

## Phase 9 — Payment

> Implement only Phase 9 using the approved gateway. Add order creation, secure checkout, raw-body signed webhook verification, server-side capture confirmation, unique event deduplication, idempotent paid transition, failed/expired/late-payment reconciliation and refund state handling. Issue no valid ticket before confirmed capture. Keep gateway secrets out of client code; use test credentials supplied through environment variables.

## Phase 10 — QR tickets

> Implement only Phase 10. On an idempotent paid transition, create one ticket per purchased unit with a unique opaque random QR token and stored token hash. Add authorized ticket detail and QR views. Never encode personal data in QR. Ensure webhook retries cannot duplicate tickets. Do not add scanner or PDF work yet.

## Phase 11 — Scanner

> Implement only Phase 11. Add admin camera scanner and backend check-in endpoint. Validate event and ticket state on the server and atomically change valid to checked-in once. Show valid, already-used, wrong-event and invalid outcomes plus permission/camera errors. Refunded/cancelled tickets must fail even when their PDF remains available.

## Phase 12 — Attendees and reports

> Implement only Phase 12. Add paginated/filterable admin attendee and booking lists, dashboard-compatible report aggregations, and safe CSV exports. Revenue counts captured payments only. Include event/date filters and check-in state; escape CSV formula content. Do not change payment lifecycle.

## Phase 13 — PDF

> Implement only Phase 13. Add an authorized PDF ticket download per ticket with Holamigoss branding, event/attendee details, unique ticket code and QR. Use a readable print layout. Preserve QR backend validation; downloading never changes ticket state.

## Phase 14 — Security and quality

> Implement only Phase 14. Review the completed Holamigoss code against `docs/10-security.md` and `docs/12-testing-guide.md`. Fix only demonstrated security, validation, race, privacy or accessibility defects. Record any unresolved issues. Do not add new features or refactor unrelated code.

## Phase 15 — Deployment

> Implement only Phase 15 after explicit deployment authorization. Configure separate client and API Vercel projects, Atlas, Cloudinary, exact CORS origins, secure cookies, custom domain and signed payment webhook. Use supplied production credentials only through environment settings. Verify the production customer purchase/check-in path and document observed results. Do not switch the gateway to live mode without owner approval.
