# Deal Closer — Test Plan (`TEST_PLAN.md`)

**Philosophy:** Never claim a feature is complete without testing it. Critical financial, state-machine, OTP, file-gating, and authorization invariants have automated tests.

---

## 1. Automated Unit & Integration Tests (Vitest)

### Money & Validation
- Paise conversion handles integers safely (`₹10,000` → `1000000`, 40% advance → `400000`, balance → `600000`).
- Rejects zero, negative, non-integer, or mismatched `advance + balance !== total`.
- Rejects invalid email formats and missing required fields.

### Deal State Machine
- Allows valid path: `draft` → `sent` → `active` → `review` → `balance_due` → `completed`.
- Rejects skipping states (e.g., `draft` → `completed`, `sent` → `review`).
- Rejects `active` → `review` if preview OR final file is missing.
- Rejects `review` → `review` revision when `revisions_used === revision_limit`.
- Rejects `balance_due` → `completed` without verified `captured` balance payment.
- Rejects editing commercial fields after acceptance (`accepted_terms_hash` set).

### Crypto & OTP Security
- OTP is 6 numeric digits, generated via CSPRNG.
- Stored hash never equals plaintext OTP.
- Valid OTP verifies before expiry; expired OTP fails; >5 attempts locks out challenge.
- Consumed OTP cannot be reused.
- AES-256-GCM encrypt/decrypt round-trip succeeds; tampered ciphertext fails auth tag verification.

### Payment Webhooks
- Valid HMAC-SHA256 signature on exact raw body succeeds.
- Invalid signature returns `401`.
- Mutated whitespace/body invalidates signature.
- Duplicate `event_id` returns `200` idempotently without re-running transitions.
- Wrong amount or wrong currency is rejected and logged without updating deal state.
- `authorized` event does **not** transition deal to `active` or `completed` (requires `captured`).
- `payment.failed` records failure without unlocking files.
- Cross-deal / wrong `order_id` is rejected.

### Receipts
- Valid receipt HMAC verifies cleanly.
- Modifying amount, code, or deal reference invalidates HMAC.
- Public verification projection omits client email, phone, private file paths, and secrets.

---

## 2. Authorization & RLS Tests (Supabase / API)
- Freelancer A cannot `GET`, `PATCH`, `publish`, `cancel`, or upload files to Freelancer B's deal.
- Unauthenticated user cannot access `/app/**` or `/api/deals/**`.
- Public user cannot enumerate deals or query `freelancers`/`payments`/`consents`.
- Final file download fails when deal is `active`, `review`, or `balance_due`.
- Final file download succeeds only when `status === 'completed'` and balance payment is `captured`.

---

## 3. Manual / E2E Walkthrough
1. Sign up → onboard → create draft deal → edit → publish → copy link & `wa.me` link.
2. Open `/d/[publicToken]` on mobile viewport (360px) in light and dark modes.
3. Request OTP → verify → accept terms → confirm terms are immutable.
4. Create Test Mode advance order → simulate signed `payment.captured` webhook → verify `active`.
5. Upload watermarked preview + final file → verify `review`.
6. Request revision → verify counter increments → hit limit → approve preview → verify `balance_due`.
7. Create Test Mode balance order → simulate signed `payment.captured` webhook → verify `completed`.
8. Download final file via 5-minute signed URL → open `/verify/[receiptCode]` → confirm safe public fields.
