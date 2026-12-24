# Deal Closer — Product Specification (`PRODUCT_SPEC.md`)

**Version:** 1.0 (MVP)  
**Status:** Active Specification  
**Initial Market:** India  
**Primary Users:** Independent freelance video editors, graphic designers, thumbnail designers, and creative professionals  
**Target Transaction Range:** ₹2,000 – ₹25,000 (INR)  
**Payment Provider:** Razorpay (Test Mode / Technology Partner OAuth pending approval)

---

## 1. Product Vision & Promise

Deal Closer is a transaction workflow platform for independent freelancers. Instead of managing deals across WhatsApp threads, payment screenshots, ad-hoc UPI requests, and unprotected file links, the freelancer shares **one deal link** that takes a client from scope agreement to verified final delivery.

**Core promise:**  
> Agree on the work. Secure the advance. Preview the result. Collect the balance. Deliver the final files.

---

## 2. Non-Escrow Business Rule

Deal Closer is **NOT an escrow service** and **never holds or forwards client funds**.

- Intended money flow: **Client → Razorpay → Freelancer**
- Deal Closer orchestrates scope consent, payment order creation (on the freelancer's authorized account), authoritative webhook verification, preview review, protected file delivery, and receipt generation.
- Freelancers cannot manually mark deals or payments as paid.
- Live payment processing remains disabled until official Razorpay Technology Partner / OAuth approval is complete (see `PAYMENT_INTEGRATION.md`).

---

## 3. Core User Flows

### 3.1 Freelancer Flow (Authenticated)
1. Sign up with email + password and verify email (Supabase Auth).
2. Complete lightweight onboarding (name, business name, category, India/INR default).
3. Optionally review payment setup instructions (`/app/settings/payments`).
4. Create a deal via the 6-step wizard (`/app/deals/new`):
   - Client info (name, email)
   - Project info (title, description, scope, deliverables, due date, category)
   - Financial terms (total ₹, advance % or ₹, auto-computed balance — stored in integer paise)
   - Revision limit
   - Terms & cancellation policy
   - Review & publish (generates unguessable `public_token`, `wa.me` share link)
5. Track deal lifecycle on `/app` and `/app/deals/[id]`.
6. Once the advance is verified (`active`), upload **both** a watermarked preview copy and the final deliverable to private storage to move the deal to `review`.
7. Respond to client revision requests by uploading a revised preview (bounded by `revision_limit`).
8. After the client approves (`balance_due`) and pays the remaining balance (verified as captured), the deal transitions to `completed`, final files unlock via short-lived signed URLs, and a verifiable receipt is issued.

### 3.2 Client Flow (No Account Required)
1. Open `/d/[publicToken]` (mobile-first, optimized for WhatsApp referrals).
2. Review freelancer name, scope, deliverables, timeline, revisions, total/advance/balance breakdown, and cancellation/refund terms.
3. Verify email with a 6-digit OTP (10-minute expiry, max 5 attempts, rate-limited, hashed at rest).
4. Explicitly accept the exact terms snapshot (stored immutably with SHA-256 `terms_hash`).
5. Pay the advance via Razorpay Checkout (pending verification UI until server confirms capture).
6. On `/d/[publicToken]/review`, view the watermarked preview, then either request a revision (with message) or approve the preview.
7. On `/d/[publicToken]/payment`, pay the remaining balance via Razorpay Checkout.
8. On `/d/[publicToken]/complete`, download final deliverables via 5-minute signed URLs and view/copy the verifiable receipt link (`/verify/[receiptCode]`).

### 3.3 Public Receipt Verification
Anyone with the random receipt code can visit `/verify/[receiptCode]` to confirm validity, amount, date, deal reference, masked client name, and payment status. No client email, phone, private files, or credentials are exposed.

---

## 4. Pricing Hypothesis (Server-Enforced)

| Plan | Price | Allowance | Features |
|---|---|---|---|
| **Free** | ₹0 | Up to 2 completed deals / month | Core deal workflow, client deal links, basic receipts |
| **Pro** | ₹299 / month | Higher / unlimited subject to fair use | Enhanced history, reporting, priority support (when available) |

Limits are enforced server-side from the `subscriptions` table. Recurring subscription billing is deferred until Razorpay Subscriptions/mandate compliance is configured.

---

## 5. Deal State Machine

Primary states: `draft` → `sent` → `active` → `review` → `balance_due` → `completed`  
Secondary states: `cancelled`, `expired`

Key invariants:
- Commercial terms become immutable upon acceptance.
- Scope/price changes after acceptance require a new deal.
- `active` → `review` requires **both** a preview file and a final file.
- `review` → `review` increments `revisions_used` (strictly `<= revision_limit`).
- `balance_due` → `completed` requires server-verified balance payment capture.
- Silent clients do not auto-approve.
- Refunds create separate append-only records and do not overwrite payment history.

---

## 6. Out of Scope for MVP

Explicitly excluded to keep the MVP focused and shippable:
- Team/agency accounts
- WhatsApp Business API (use `wa.me` share links)
- SMS OTP (email OTP only)
- Automatic watermark generation (freelancer uploads a separate watermarked preview)
- GST invoicing / legally certified tax invoices
- Platform commissions, split payments, escrow
- Advanced CRM, AI contract generation, AI dispute resolution
- Native mobile apps, marketplace discovery, freelancer bidding
