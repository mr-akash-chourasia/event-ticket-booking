# QA and release checklist

Use isolated staging data. Proposed fixture Neon Nights, General ₹799, VIP ₹1,499 and Free ₹0. Seed two separate events, an owner, two different guest sessions and a one-ticket tier. Automated integration tests use PostgreSQL and a controllable clock. Status of all checks is pending implementation.

## Functional acceptance

| ID | Scenario | Expected outcome |
|---|---|---|
| T01 | Publish, unpublish, duplicate, archive | Direct link and home reflect status. Duplicate has fresh inventory. Old purchases remain accessible |
| T02 | Invalid mobile, blank address, short name, quantity 11 with max 10 | Field errors and no hold |
| T03 | Submit two free tickets | No gateway order. Two unique QR codes, downloadable ticket and one delivery job |
| T04 | Two clients reserve the last ticket simultaneously | One success, one conflict, stock never negative |
| T05 | Repeat submit with same key, then change body | Same booking for replay, conflict for changed payload |
| T06 | Price changes after opening checkout | Explicit reconfirmation. Existing hold keeps original amount |
| T07 | Pay ₹1,598 then close browser | Verified capture issues exactly two tickets and recovery succeeds |
| T08 | Send same capture twice and later failed event | One confirmation, two tickets and no reversal |
| T09 | Wrong amount or invalid provider signature | No ticket. Invalid signature rejected. Amount mismatch reviewed |
| T10 | Advance past expiry, then capture with and without remaining capacity | Reallocate once when possible, otherwise refund review |
| T11 | Capture and expiry at same instant | Single consistent allocation. No double release |
| T12 | Same QR on two phones, then second ticket | One first admission and one repeat warning. Second ticket remains usable |
| T13 | Wrong event, altered QR, cancelled booking, refunded PDF | All rejected with correct reason |
| T14 | SMS outage, retry and manual resend | Ticket remains accessible. Resend preserves ticket identity |
| T15 | Recovery OTP expired, reused or for another mobile | No unrelated booking data returned |
| T16 | Filter export by event and check-in state | Export matches all filtered rows, amounts count once per booking |
| T17 | Revoke owner session and retry admin mutation | Unauthorized request denied |
| T18 | Gateway outage, uncertain order creation and missed webhook | No duplicate charge request. Reconciliation resolves final state |
| T19 | Camera permission denied or network lost | Manual lookup on connected device. Unverified status during outage |
| T20 | Reduce capacity below current commitments | Edit rejected. Existing orders intact |

## Performance and compatibility

- Run a staged ramp to 500 concurrent visitors on list and detail pages with realistic think time. Record throughput, errors, API latency and DB pool wait. Run a separate burst against limited inventory using simulated payments.
- Proposed measurement uses p95 for page load under 3 seconds on simulated 4G and scan result under 2 seconds. Time complete check-in separately against under 3 seconds per person. Record device, network and test build.
- Exercise latest two Chrome, Safari and Samsung Internet versions plus available Android 8+ and iOS 14+ baseline devices. Record unsupported combinations explicitly. Check printed QR, dim screen, payment return, back button and repeated refresh.
- After launch track confirmed paid bookings / paid form starts above 30%, successful payments / initiated payment attempts above 95%, average booking time under 2 minutes and uptime target 99.5%. Exclude test orders. Duplicate entries and oversold tickets must be zero.

## Go-live evidence

- [ ] QA owner records build, test IDs, actual outcomes and unresolved issues.
- [ ] Client confirms branding, prices, refunds, OTP and real ticket delivery.
- [ ] Operations verifies backup restore, rollback, alerts and gateway reconciliation.
- [ ] Venue operator demonstrates check-in, repeat scan and manual lookup.
- [ ] Launch owner resolves payment, privacy, oversell and duplicate entry failures before release.

[Back to master plan](PLANNING.md)
