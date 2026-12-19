# Phase-wise Implementation Roadmap

Each phase requires review of the files it touches and approval before the next phase. File names are proposals; follow existing code once it exists. No phase should modify unrelated modules. Suggested tests are future acceptance checks, not instructions to run anything while writing this plan.

| Phase | Objective and prerequisites | Files / dependencies / configuration | Work, API and data change | Output, checks and common mistake |
|---|---|---|---|---|
| 0 | Approve requirements and architecture | `docs/*`; no runtime dependencies | Confirm business rules, provider, deployment layout, data model | Approved scope; avoid treating mockup data as real |
| 1 | Set up monorepo; Phase 0 | root, `client/`, `server/`, env examples, ignore, Vercel config; React/Vite, Express, Mongoose, Tailwind | Configure client/API entries and Atlas connection | Client/API skeleton; verify env separation; avoid public secrets or continuous server assumption |
| 2 | Black/gold design system; Phase 1 | client styles, components, layouts; Tailwind | Build responsive header/sidebar/cards/forms/states | Reusable visual system; verify mobile and accessibility; avoid copying fake screenshot data |
| 3 | Admin auth; Phases 1–2 | Admin model, auth routes/controller/middleware, auth context/login | bcrypt, JWT cookie, protected `/admin/*` | Secure login/logout; check invalid/expired sessions; avoid localStorage tokens |
| 4 | Real dashboard; Phases 1–3 | dashboard page, report query service | `GET /admin/dashboard`, aggregation indexes | Counts, trends, recent bookings; check empty data; avoid hardcoded metrics |
| 5 | Event management; Phases 1–3 | Event/TicketType models, admin event routes/pages, Cloudinary service | CRUD, soft delete, publish, image upload | Searchable events; check date/capacity validation; avoid deleting historical references |
| 6 | Public listing/details; Phase 5 | public pages, event API client | `GET /events`, `GET /events/:id` | Published events only; check sold-out/empty states; avoid exposing drafts |
| 7 | Customer form; Phase 6 | booking page, validators, order summary | Validate input and display server prices | Complete form flow; check mobile/quantity; avoid trusting client totals |
| 8 | Holds and inventory; Phases 5, 7 | Booking model/service/routes, expiry handler | Atomic reservation, lookup, release | No oversell; check concurrent last-ticket requests; avoid partial holds |
| 9 | Gateway payment; Phase 8 | Payment model/service/routes/webhook, checkout page | Create order, verify signatures, idempotent paid state | Paid booking only after capture; check retry/late payment; avoid trusting callback |
| 10 | Issue QR tickets; Phase 9 | Ticket model/service, ticket page | Unique token/hash and authorized ticket APIs | One ticket per paid unit; check duplicate webhook; avoid personal data in QR |
| 11 | Scan/check-in; Phase 10 | scanner page, check-in service/route | Atomic one-time update | Valid/already used/invalid/wrong event; check concurrent scans; avoid client-only validation |
| 12 | Attendees/reports; Phases 9–11 | admin lists, report aggregations, CSV utility | Filtered APIs and exports | Accurate paid revenue/check-in totals; check CSV escaping; avoid pending revenue |
| 13 | PDF tickets; Phase 10 | PDF utility, download endpoint | Render branded ticket with QR | Readable PDF; check revoked ticket behavior; avoid exposing other bookings |
| 14 | Security and quality review; Phases 1–13 | Focused fixes in affected files | Rate limits, validation, error handling, edge cases | Release candidate; check privacy and concurrency; avoid scope creep |
| 15 | Deployment; Phase 14 | Vercel settings, domains, webhook config | Deploy client/API, Atlas, Cloudinary, gateway | Production smoke checks; avoid mixing test/live credentials |

The detailed copy-paste prompt for each phase is in `14-codex-prompts.md`. Implementation should stop after each phase and report changed files, behavior and any unverified risks. A later phase may refine the structure based on verified constraints, but must document the reason before changing interfaces.
