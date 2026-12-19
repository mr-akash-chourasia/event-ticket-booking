# Proposed File Structure and Responsibilities

```text
event-ticket-booking/
  client/
    package.json                 Vite/React client scripts and dependencies
    index.html                   Holamigoss document title and mount point
    src/
      main.jsx                   React bootstrap
      App.jsx                    Route definitions and providers
      styles/index.css           Tailwind entry and design tokens
      api/client.js              HTTP client, credentials, normalized errors
      api/events.js              Public and admin event requests
      api/bookings.js            Booking and ticket requests
      api/admin.js               Admin auth, reports and scanner requests
      components/                Button, Input, Card, Modal, Loading, ErrorState
      layouts/PublicLayout.jsx   Customer header and mobile navigation
      layouts/AdminLayout.jsx    Protected sidebar and header
      context/AdminAuth.jsx      Admin session state
      pages/public/              Home, EventDetails, BookingForm, Payment,
                                 PaymentSuccess, MyTicket, MyBookings
      pages/admin/               Login, Dashboard, CreateEvent, ManageEvents,
                                 Bookings, Scanner, Attendees, Reports
      utils/                     Currency, date and form display helpers
  server/
    package.json                 API dependencies and local script
    api/index.js                 Vercel function entry, exports Express app
    src/app.js                   Middleware and route mounting; no listen call
    src/config/db.js             Reused Atlas connection
    src/config/cloudinary.js     Image storage client
    src/models/                  Admin, Event, TicketType, Booking, Payment,
                                 Ticket, ProcessedWebhookEvent
    src/routes/                  Public, admin, payment, webhook and scan routes
    src/controllers/             Parse HTTP input, call services, send responses
    src/services/booking.js      Holds, expiry, paid transition and issuance
    src/services/payment.js      Gateway order, verification, reconciliation
    src/services/ticket.js       QR token, ticket retrieval and PDF data
    src/services/checkIn.js      Atomic single-use scan logic
    src/middleware/              Auth, validation, rate limiting, errors
    src/validators/              Request schemas
    src/utils/                   Errors, CSV, dates and IDs
  docs/                          This blueprint and phase prompts
  package.json                   Optional root workspace scripts, if approved
  .gitignore                     Ignore local secrets and generated artifacts
  .env.example                   Names of required variables only
  vercel.json                    Routes/functions if deployment layout needs it
```

Routes call controllers; controllers call services and models; services own cross-record state rules. The client calls only REST APIs. The exact Vercel project layout must be chosen in Phase 1: recommended separate client and API Vercel projects from one repository, with explicit `VITE_API_BASE_URL` and CORS origin. If a single project is chosen, rewrite routing accordingly before implementation. Avoid creating every proposed file up front; add it in the phase that needs it.
