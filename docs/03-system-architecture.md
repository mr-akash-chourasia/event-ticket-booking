# System Architecture

```mermaid
flowchart LR
  C[Customer React app] -->|HTTPS REST| API[Express API on Vercel Functions]
  A[Admin React app] -->|HTTPS REST| API
  API --> DB[(MongoDB Atlas)]
  API --> IMG[Cloudinary]
  API --> PAY[Payment gateway]
  PAY -->|Signed webhook| API
  A -->|Camera QR scan| API
  API --> PDF[Server-generated ticket PDF]
```

One React/Vite client contains public and protected admin routes. Express exports a serverless-compatible handler; it does not listen continuously in production. Controllers handle HTTP, services handle booking/payment/QR rules, and Mongoose models own persistence constraints. A reused MongoDB connection is held in the warm function instance. Cloudinary stores event images; MongoDB stores URLs and public IDs.

```mermaid
sequenceDiagram
  participant C as Customer
  participant API as Backend
  participant DB as MongoDB
  participant G as Gateway
  C->>API: Create booking request
  API->>DB: Atomically reserve capacity, create booking
  API->>G: Create payment order
  API-->>C: Checkout details
  C->>G: Pay via UPI
  G->>API: Signed webhook
  API->>G: Verify signature/status
  API->>DB: Idempotently mark paid and issue tickets
  C->>API: Poll booking/payment status
  API-->>C: Success and ticket access
```

The webhook is authoritative. The browser callback can trigger server reconciliation but never creates tickets on its own. A unique gateway payment ID and an atomic paid transition prevent duplicate issuance. If payment succeeds after a hold expires, reconcile by reserving available capacity atomically; if unavailable, mark for refund/manual resolution rather than oversell.

```mermaid
sequenceDiagram
  participant S as Admin scanner
  participant API as Backend
  participant DB as MongoDB
  S->>API: Scan opaque QR token and event ID
  API->>DB: Find ticket by token hash
  API->>DB: Atomic valid to checked_in transition
  DB-->>API: Updated ticket or no match
  API-->>S: Valid, already used, wrong event, or invalid
```

Avoid persistent jobs inside Vercel functions. A scheduled endpoint or external scheduler can expire reservations; every booking/payment read also checks expiry so correctness does not depend on a scheduler running exactly on time.
