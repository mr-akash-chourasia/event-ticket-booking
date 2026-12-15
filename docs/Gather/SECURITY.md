# Access, privacy and recovery plan

## Permission map

| Action | Guest | Owner | Scanner role, if enabled |
|---|---|---|---|
| View published events and start booking | Yes | Yes | Yes |
| View ticket | Scoped session or ticket link | Booking detail | Minimal result during scan |
| Search mobile, export, resend | Own recovery via OTP only, no exports | Yes | No |
| Event edits, refund record, settings | No | Yes | No |
| Check-in | No | Yes | Assigned events only |

Apply permission and object ownership in Spring Security and service methods. OwnerRoute controls navigation. A booking identifier alone grants no private read access.

## Session flow

1. Provision first owner with one-time setup invitation. Store adaptive password hash through Spring Security PasswordEncoder. Rate-limit login. Recommend owner second factor before launch.
2. After login rotate server session. Use secure HttpOnly host-only cookie, suitable SameSite policy, explicit allowed frontend origin and credentialed requests. Browser mutations require CSRF protection. Configure separate provider authentication for the webhook.
3. Enforce idle timeout and logout. Reset request shows generic response. Deliver short-lived single-use reset link via configured provider, then invalidate previous sessions.
4. For checkout and recovery OTP use separate purposes. Suggested initial settings are 5-minute lifetime, 60-second resend cooldown and 5 verification attempts. Throttle by mobile, session and IP. Test limits on shared venue networks.
5. Consume challenge once. Recovery lists only bookings tied to the verified normalized mobile. Clear cached private queries on logout, expiry and account changes.

## Data handling

- Collect only agreed fields. Form shows purpose, privacy link and consent version. Record timestamp. Decide retention periods and deletion procedure with client before launch.
- Keep mobile, address, QR, ticket URLs, OTP, secrets and session cookies out of telemetry. Mask search results where practical. Disable shared caching on private responses. Exclude third-party tracking from ticket views.
- Store provider secrets and signing keys server-side. Maintain signing key versions until existing tickets expire. Restrict banner uploads by type, decoded image dimensions and size. Use generated object keys.
- Export requires owner authorization. Log event, filters and row count. Neutralize spreadsheet formula prefixes in user-provided text. Keep export links short lived if generated asynchronously.
- For deletion requests, verify ownership, identify related bookings, review retention obligations, remove or anonymize eligible personal fields and log completion. Reapply deletion records after restoring older backups.

## Acceptance checks

Test access to a second buyer's ticket using the first session, OTP replay across purposes, expired reset links, unauthorized event scans, revoked ticket links and exports containing formula-like names. Require denied access without personal-data leakage. Client approves privacy wording and operational retention schedule.

[Back to master plan](PLANNING.md)
