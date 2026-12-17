# Configuration and Vercel Deployment Guide

## Proposed layout

Use one repository with two Vercel projects: `client` (Vite static output) and `server` (Express exported as a Vercel Function through `api/index.js`). Configure the client SPA rewrite and server `/api/v1/*` routing as needed for the actual Vercel project settings. Do not call `app.listen()` in production. A separate long-running backend host becomes appropriate if persistent workers, long QR sessions, high webhook volume or function duration limits become operational constraints.

## Environment variable names

| Project | Variable | Purpose |
|---|---|---|
| Client | `VITE_API_BASE_URL` | Public HTTPS API base URL; contains no secret |
| Server | `NODE_ENV` | Environment mode |
| Server | `MONGODB_URI` | Atlas connection string, server only |
| Server | `JWT_SECRET` | Strong random admin signing secret |
| Server | `CLIENT_ORIGIN` | Exact frontend origin for CORS |
| Server | `PUBLIC_APP_URL` | Ticket and redirect URLs |
| Server | `CLOUDINARY_CLOUD_NAME` | Cloudinary account |
| Server | `CLOUDINARY_API_KEY` | Server upload credential |
| Server | `CLOUDINARY_API_SECRET` | Server upload secret |
| Server | `RAZORPAY_KEY_ID` | Public checkout key, exposed only as required by checkout |
| Server | `RAZORPAY_KEY_SECRET` | Server API secret |
| Server | `RAZORPAY_WEBHOOK_SECRET` | Webhook signature key |
| Server | `CRON_SECRET` | Auth for reservation cleanup endpoint, if used |

Create `.env.example` with names and placeholder descriptions during Phase 1. Never commit real `.env` values. In production, set variables separately in Vercel. Pin allowed Atlas network access and credentials appropriately for serverless egress. Reuse the database client/promise across warm function calls; do not assume the instance remains alive.

## Setup sequence

1. Create Atlas cluster/user/database and Cloudinary account. Create payment gateway test account and finish KYC before live payments.
2. Configure the API project root as `server`, its function entry/routing, secrets, Atlas access and CORS origin.
3. Configure the client project root as `client`, build output and `VITE_API_BASE_URL` pointing to the API HTTPS URL. Add an SPA route fallback.
4. Set gateway webhook URL to the deployed `/api/v1/webhooks/razorpay` endpoint with the same signing secret. Subscribe only to needed payment/refund events.
5. Configure custom domains and HTTPS, then update `CLIENT_ORIGIN`, `PUBLIC_APP_URL`, gateway callbacks and CORS.
6. Deploy preview and production environments separately. Confirm payment in test mode, signed webhooks, ticket issuance, scanner lookup and PDF access before switching live gateway keys.

Common failures: browser CORS/cookie mismatch, SPA refresh 404, webhook body parsed before signature check, Atlas connection exhaustion, missing server env values, function timeout on image/PDF operations, mixed test/live gateway keys and wrong callback domain. Fix the specific configuration or move long operations to appropriate infrastructure. Serverless functions do not guarantee scheduled processing; use Vercel Cron or another scheduler for expiry cleanup and keep on-access expiry checks.
