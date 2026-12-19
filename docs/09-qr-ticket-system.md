# QR Ticket and Check-in

Generate an independent cryptographically random token for each paid ticket. QR encodes a compact HTTPS scan URL or opaque token; it contains no name, mobile or address. Store a SHA-256 hash of the token with a unique index and show the raw token only in authorized ticket views and PDF. The admin scanner reads the token and submits it with the selected event ID to the backend.

The backend looks up the hash, checks paid booking, event match, valid ticket state, event entry policy and refund/cancellation state, then performs a conditional atomic update from `valid` to `checked_in` with `checkedInAt`. Exactly one concurrent scan succeeds. A repeat returns `already_used`; wrong event returns `wrong_event`; absent/invalid/refunded returns `invalid`. Do not trust the color or content of a QR image without this lookup. Camera permissions and HTTPS are required in browsers; provide an error state when permission is denied or a device has no camera.
