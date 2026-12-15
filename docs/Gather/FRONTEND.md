# Frontend structure • React, TypeScript and Vite

Mobile-first public booking aur responsive owner console ek React app mein rahenge. Tailwind CSS ke design tokens, React Router, TanStack Query, React Hook Form aur Zod proposed stack hai. Gather mockups se ivory background, dark text aur coral primary actions lo. Client name, logo aur colors settings se load karo.

## apps/web/src

| Directory | Proposed files | Purpose |
|---|---|---|
| app/ | router.tsx, providers.tsx, OwnerRoute.tsx | Lazy routes, session check aur query cache |
| layouts/ | PublicLayout.tsx, AdminLayout.tsx | Mobile header, desktop sidebar, compact admin navigation |
| features/events/ | EventList, EventDetails, TicketSelector | Published list, direct link, availability |
| features/checkout/ | BookingForm, OtpStep, OrderSummary, PaymentStatus | Form, quantity review aur payment handoff |
| features/tickets/ | TicketCarousel, TicketDownload, FindTicket | One QR per page, PDF aur recovery |
| features/admin/ | Login, ResetPassword, Overview, EventEditor, Bookings, BookingDetail, Settings | Owner management |
| features/scanner/ | CameraView, ScanResult, ManualLookup | Camera lifecycle aur per-ticket entry |
| components/ | Button, Field, Dialog, StatusBanner, Skeleton | Shared accessible controls |
| lib/ | api.ts, currency.ts, dates.ts, errors.ts | Credentials, request ID, INR and IST formatting |
| styles/ | tokens.css, global.css | Brand and responsive spacing |

## Public routes and navigation

| Route | Screen behaviour |
|---|---|
| / | Active events with category filters, starting price and Find my ticket. Empty state if no events |
| /event/:slug | Banner, venue/map, sales window, available count, tier selector and sticky total. Show Upcoming, Sold out or Booking closed as applicable |
| /checkout/:slug | Name, Indian mobile, address, consent, conditional OTP and review. Free action says Confirm booking, paid says Pay with UPI |
| /payment/:bookingId | Processing, order ready, confirmed, failed, expired or refund review. Retry only after checking previous attempt |
| /ticket | Exchange secure link fragment for scoped session, remove fragment, then display ticket number, QR, event, buyer and download |
| /find-ticket | OTP challenge → matching bookings → selected ticket |

Selector mein one active tier rakho. General quantity 2 se VIP choose karne par switch confirmation lo. Refresh par slug aur selection restore karke availability refetch karo. Buyer details React form state mein rakho. Browser ko public totals par authority mat do.

## Owner routes

- /admin/login and /admin/reset for session and recovery. Session expire hone par original safe admin path preserve karo.
- /admin dashboard with event/date filters, sold, free, remaining, check-ins, revenue, pending/failed payments aur chart. Active view mein 15-second refresh suggested hai.
- /admin/events, /admin/events/new and /admin/events/:id/edit for draft, duplicate, preview, publish, close and archive. Capacity reduction conflict par minimum allowed value dikhao.
- /admin/bookings and /admin/bookings/:id for search, pagination, export, resend, cancellation and refund record. Group entry ko 1 of 2 checked in jaise show karo.
- /admin/scanner for event choice and check-in. /admin/settings for profile, branding, OTP toggle, template selection and gateway onboarding status.

## UI state and mobile testing

1. Submit par same logical request ke liye same key reuse karo. Double tap disable karo. Price conflict par revised total show karke fresh confirmation lo.
2. Payment return par status poll 2 seconds se start karo, phir delay badhao. Hidden tab mein pause karo. Focus par refetch karo. Timeout ke baad Check status aur recovery link do.
3. Confirmation par private ticket query load karo. Swipe aur previous/next buttons dono available hon. Ticket page par low brightness scan aur print contrast test karo.
4. Scanner module route open hone par load karo. Result ke baad camera pause karo. Route leave par media tracks stop karo.
5. 360px width, zoom, keyboard navigation, visible labels, focus return, screen reader announcements aur readable contrast check karo. Status ke liye text + icon use karo. Hero image responsive rakho aur admin charts public bundle se alag load karo.

[Back to master plan](PLANNING.md)
