# Event ticket booking • Master development plan

PRD v1.0 draft | Single organizer | Mobile web | INR | Asia/Kolkata

**Pehla working demo** — Owner ek event publish kare, guest bina login 2 free tickets book kare, phir owner dono tickets separately scan kare. Pehle ticket ka repeat scan original entry time dikhaye. Is demo se payment integration se pehle capacity aur gate logic test ho jayega.

## Project map

Ek Git repository mein apps/web (React), apps/api (Spring Boot), infra (local services and deployment), docs (ye files) aur .github/workflows (CI) rakho. Gather mockup ka sample naam hai. Branding settings se change hogi.

- [FLOWS.md](FLOWS.md) — Customer, admin aur gate journeys
- [BACKEND.md](BACKEND.md) — Spring Boot packages, jobs and transaction boundaries
- [FRONTEND.md](FRONTEND.md) — React folders, routes and UI states
- [DATABASE.md](DATABASE.md) — Tables, relationships, Flyway and inventory logic
- [API.md](API.md) — REST endpoints, sample requests and errors
- [PAYMENTS.md](PAYMENTS.md) — UPI, verification, reconciliation and refunds
- [QR_AND_SMS.md](QR_AND_SMS.md) — QR issue, SMS retries and entry decisions
- [SECURITY.md](SECURITY.md) — Access, OTP and privacy
- [DEPLOYMENT.md](DEPLOYMENT.md) — Local setup, CI/CD, production and rollback
- [TESTING.md](TESTING.md) — Acceptance matrix and launch checks

## Delivery backlog

One full-time full-stack developer ke liye 5–6 weeks ka initial estimate hai. Provider approval aur client feedback ka time separately track karo. Har row ka exit check staging par demo karo.

| Milestone | Implementation order | Exit check |
|---|---|---|
| W1 · Foundation | Migrations → owner session/reset → event editor → ticket tiers → publish → public list. CI aur staging day one se | Draft private hai. Publish karte hi home aur direct URL par same inventory dikhe |
| W2 · Free booking | Form validation → transactional stock → free confirmation → ticket page + download → scanner + manual lookup | Do tickets alag scan hon. Simultaneous repeat scan mein ek entry ho |
| W3 · Paid booking | Gateway test account → 10 min hold → provider order → webhook → status page → expiry aur reconciliation | Browser close, failed payment, late success aur repeated callback tests pass |
| W4 · Owner operations | SMS delivery → OTP recovery → resend → filters/export → dashboard → cancellation/refund record → settings | Owner transaction find, resend, refund record aur invalid QR demonstrate kare |
| W5 · Readiness | Mobile compatibility, keyboard access, privacy, load, backup restore, alerting, pilot rehearsal | QA matrix pass ho aur client UAT sign off kare |
| W6 · Launch buffer | Provider approval gaps, pilot issues, production domain, authorized live payment check, settlement tracking | Owner amount reconcile kare aur gate team entry practice complete kare |

## Decisions before implementation

| Kab / owner | Confirm karna hai | Proposed default |
|---|---|---|
| Day 1 · Client | Gateway merchant account, bank verification, SMS provider/templates, domain ownership | Client-owned gateway, SMS first. Availability aur fees confirm karo |
| Day 1 · Client | Gate count, crowd size, connectivity | Single owner scanner. Multiple operators hon toh scoped staff access W2 mein lao |
| W1 · Product | Language, brand, address, per-person names, multi-day pass | English, free-text address, buyer name, one admission per QR |
| W1 · Product | Mixed tiers, ticket limit, venue capacity | One tier per booking, max 10 configurable. Tier capacities ka sum venue limit ke andar |
| Before W3 · Client | Fees, taxes, cancellation window, refunds and resale | Displayed total inclusive for examples. Full refund via gateway console, app records verified outcome. Cancelled stock automatically reopen nahi hoga |
| Before W4 · Client | OTP, consent wording, retention, deletion contact | Checkout OTP configurable. Recovery OTP compulsory. Retention period client se document karo |

## Release boundaries and PRD coverage

- FR-1–4 public discovery and checkout. FR-5–6 hosted UPI and settlement. Mobile intent aur desktop payment QR primary flows hain. UPI ID entry ko provider eligibility ke baad hi enable karo.
- FR-7–8 ticket delivery and recovery. FR-9–14 owner access, management, reports and check-in. FR-15 mein release table ko baseline maana hai. Agar dashboard se refund initiate karna launch requirement hai toh W3 mein API aur refund failure tests add karke estimate revise karo.
- V1.1 mein FR-16 cash bookings, FR-17 summaries, staff, WhatsApp aur refund initiation. V2 mein coupons, waitlist, multiple organizers aur native apps. Seat map current scope ke bahar hai.

## First sprint checklist

- [ ] Client dependencies ke owner aur target dates record karo.
- [ ] Web, API aur temporary PostgreSQL ke saath CI build chalao.
- [ ] Seed one draft event, free tier, General ₹799 aur VIP ₹1,499 in development.
- [ ] Owner publish → guest view → close → booking rejected demo karo.
- [ ] Har milestone ke saath automated tests, migration review, API examples aur staging results update karo.
