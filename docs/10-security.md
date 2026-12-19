# Security and Privacy

- Validate all API input on the server, including object IDs, lengths, dates, money, quantity, file type and size. Escape user content in the UI; avoid rendering raw HTML.
- Apply Helmet and restrictive CORS; use exact allowed origins, correct cookie credentials and CSRF protection where cookie semantics require it. Keep JWT, MongoDB, Cloudinary and gateway secrets only in server environment variables.
- Rate-limit login, booking creation, lookup, payment and scanner endpoints. Protect against NoSQL operator injection through schema validation and typed queries.
- Use TLS, secure cookies, bcrypt password hashes, short-lived sessions and least-privilege database/service credentials.
- Verify payment checkout signatures and raw-body webhook signatures; check captured amount/currency/order on the server. Deduplicate webhook events and make state transitions idempotent.
- Treat customer access links as bearer secrets. Hash them in storage, keep them out of logs, and offer a way for the owner to revoke them if needed.
- Minimize personal data collected. Publish a privacy notice covering purpose, retention, processors, consent/notice, access/correction/deletion requests and contact channel. Review applicable Indian DPDP obligations with qualified counsel before launch; do not claim legal compliance solely from this plan.
- Restrict admin CSV exports and mask personal data in routine logs. Protect backups and define deletion/retention procedures.

Important edge cases: sold-out races, partial multi-type reservations, gateway timeouts, webhook retries/out-of-order events, payment capture after expiry, refund after PDF download, duplicate scan races, wrong-event scan, image upload failures, timezone boundaries, CSV formula payloads and forged booking lookup requests.
