# Payment and Reservation Flow

1. Validate customer and item input; read current event/ticket prices on the server.
2. Atomically reserve each requested ticket type, create a short-lived booking and record its expiry. A transaction rolls back partial multi-type holds.
3. Create a gateway order for the exact server amount. Record provider order ID; return only public checkout parameters. A retry reuses a valid existing order where supported.
4. Customer pays through gateway UPI checkout. The browser shows pending until backend status confirms capture.
5. Verify webhook HMAC against raw body and store a unique gateway event ID. Reconcile order/payment IDs, amount, currency and captured status using the gateway API when needed.
6. In a transaction, make a single `reserved/pending -> paid` transition, move inventory from reserved to sold, and create the exact quantity of unique tickets. Retried webhooks return without issuing duplicates.
7. Failed or expired payments release holds once. An abandoned checkout expires by scheduled cleanup plus on-access checks. A late captured payment must reconcile without overselling; if capacity cannot be obtained, record a refund/manual-resolution state.
8. Refund/cancellation events invalidate issued tickets, including already downloaded PDFs. The scanner always checks backend state.

Razorpay is the default candidate because its UPI checkout, orders and webhook model fit this flow. Cashfree is a viable alternative if account terms, settlement, supported methods or onboarding are better. Confirm current provider APIs, fees and account eligibility from the provider's official docs during the payment phase. The gateway settles to the event owner's verified bank account; Holamigoss stores transaction references, not banking or UPI credentials.
