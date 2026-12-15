# Ticket delivery and entry verification

## One booking, multiple admissions

Booking BK-784291 mein quantity 2 hai. TicketIssuer ordinal 1 aur 2 store karta hai. Display codes GN-1042 aur GN-1043 example hain. Dono ka independent state VALID hai. QR payload mein randomized identifier, event binding, version aur server signature rakho. Display code lookup ke liye hai. QR, SMS link aur checkout session ki permissions alag hain.

## Ticket delivery

1. Confirmation commit ke saath outbox row create karo. Deduplication key mein booking ID aur delivery generation rakho. Automatic retry same generation use kare.
2. Worker opaque long random link token banaye. Token ka digest aur expiry database mein rakho. Retry ke liye original message ko short-lived encrypted delivery payload mein rakho, delivery ke baad remove karo. Track provider reference and delivery receipt.
3. SMS example — “Your Neon Nights booking is confirmed. View both tickets at {secureLink}.” Template aur sender client se approve karao. Browser /ticket#token=… se token read karke POST exchange kare. URL clean karo. Ticket link share hone par holder ticket dekh sakta hai.
4. Failure par suggested retry delays 1, 5 aur 15 minutes. Unknown send outcome par provider receipt check karo. Exhausted attempts owner ko show karo. Manual resend new delivery generation banata hai aur existing QR reuse karta hai.
5. Ticket page par large high-contrast QR, quiet margin, buyer, venue, date, tier, code aur ordinal dikhao. Download mein har ticket alag page par rakho. Old PDF ke liye bhi gate current server state check karega.

## Scanner decision table

| Check in order | Operator result | Database action |
|---|---|---|
| Missing permission or expired session | Login required | Reject before lookup |
| Signature invalid or ticket missing | INVALID | Record minimal rejection |
| Selected event mismatch | WRONG_EVENT | Keep ticket unused |
| Booking cancelled, refunded or ticket revoked | CANCELLED | Reject even if PDF still exists |
| Booking lacks confirmation | UNCONFIRMED | Reject |
| Same ticket already admitted | ALREADY_USED and original time | Keep original scan timestamp |
| Eligible and unused | VALID with buyer and tier | Store operator, time and accepted scan in one transaction |

## Race and retry behaviour

Lock booking before ticket so cancellation and check-in are serialized. Resolve booking from ticket, verify event and confirmed allocation under lock, then conditionally update. Use the same service for manual entry after authorized selection.

```sql
UPDATE tickets
SET status = 'USED', checked_in_at = CURRENT_TIMESTAMP,
    checked_in_by = :operator_id
WHERE id = :ticket_id AND booking_id = :booking_id AND status = 'VALID'
RETURNING checked_in_at;
```

Zero updated rows par current state re-read karo. Same network request key par original result return karo. New scan new key ke saath previous entry time dikhaye. Invalid attempts mein QR payload log mat karo.

Camera unavailable ho toh ticket code ya mobile search → correct event → ticket ordinal select → confirm. Internet unavailable ho toh Unverified show karo. Backup connection switch karke status verify karo. Scanner-only role add hone par mobile lookup owner tak restrict karo.

[Back to master plan](PLANNING.md)
