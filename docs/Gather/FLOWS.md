# Application flows • Customer, owner and gate

## Event publish karne se ticket milne tak

```mermaid
flowchart TD
 A["Owner publishes event"] --> B["Guest selects tier and quantity"]
 B --> C["Validate details and optional OTP"]
 C --> D{"Capacity available?"}
 D -->|No| E["Refresh availability"]
 D -->|Yes| F{"Total zero?"}
 F -->|Yes| G["Confirm and issue tickets"]
 F -->|No| H["Hold stock and open UPI"]
 H --> I{"Verified capture?"}
 I -->|Yes| J["Check allocation again"]
 J -->|Allocated| G
 J -->|Sold out| K["Refund review"]
 I -->|Pending| L["Reconcile and expire unpaid hold"]
 G --> M["Display QR and queue SMS"]
```

**Example** — Neon Nights mein General ki capacity 100 hai, 96 allocated aur 2 held hain. Aditi 2 × ₹799 choose karti hai. Backend ₹1,598 calculate karta hai. Hold ke baad available 0, allocated 96 aur held 4 honge. Capture ke baad allocated 98, held 2, available 0. Aditi ko ek booking link aur 2 distinct tickets milte hain. Unpaid expiry hoti toh allocated 96, held 2 aur available 2 hote.

## Owner flow

1. Login → Events → Create. Banner, description, category, venue, map, dates, sales window aur tiers fill karo. Draft preview mein mobile view check karo.
2. Publish karte hi permanent list aur slug URL refresh hote hain. Duplicate action new draft banata hai with fresh IDs and zero inventory usage.
3. Price change future orders par lagega. Unpublish se new sales rukti hain. Existing confirmed ticket aur valid in-flight holds apni original terms par rehte hain. Event cancellation alag explicit action hai.
4. Dashboard par event/date filter set karo. Bookings mein buyer, ticket ID ya mobile search karo. Detail mein individual entries, payment ref aur delivery status verify karo. Export current filters respect kare.
5. Booking cancel karte waqt reason log karo. Payment refund aur admission cancellation ki separate history dikhao.

## Guest recovery

Payment ke beech browser close ho gaya toh gateway event backend tak independently aata hai. Same browser mein status page reopen karo. Dusre device par Find my ticket → mobile → OTP → verified mobile ki bookings → selected ticket. Processing payment ho toh status aur last update dikhao. SMS delivery delay mein confirmed ticket directly download ho sakta hai.

## Venue sequence

```mermaid
sequenceDiagram
 participant O as Operator
 participant W as Scanner
 participant A as API
 participant D as PostgreSQL
 O->>W: Select event and scan
 W->>A: Submit event and QR
 A->>A: Verify operator and signature
 A->>D: Lock booking and check ticket
 D-->>A: First use or previous entry time
 A-->>W: Result and minimal details
 W-->>O: Show result until next scan
```

Aditi ka first QR 18:42 par scan hua. Second gate par wohi QR 18:44 par Already used, first scan 18:42 dikhaye. Dusra QR independently valid hai. Camera permission deny ho toh owner booking search se individual ticket select karke check-in kare. Network timeout par entry uncertain dikhao aur status verify karo.

[Back to master plan](PLANNING.md)
