# Deal Closer — Razorpay Payment Integration (`PAYMENT_INTEGRATION.md`)

**Status:** Test Mode Architecture — **NOT APPROVED FOR LIVE FUNDS YET**  
**Last Reviewed:** Based on current official Razorpay documentation

---

## 1. Non-Escrow Requirement

Deal Closer is **not** an escrow platform, wallet, or payment aggregator. The intended money flow is strictly:

```text
Client  ──►  Razorpay  ──►  Freelancer
```

Deal Closer must **never** collect client funds into its own bank account and forward them to freelancers.

---

## 2. Official Razorpay Model Review

We reviewed official Razorpay documentation for SaaS platforms enabling sub-merchants to accept payments directly:

| Model | Official Support | Fit for Deal Closer MVP | Status / Restrictions |
|---|---|---|---|
| **Razorpay Technology Partner + OAuth** | Officially documented (`auth.razorpay.com/authorize`, `/token`, `Bearer <access_token>` on Orders API) | **Best long-term match** — freelancers connect their own Razorpay account via OAuth; funds settle directly to freelancer; platform never sees freelancer API secret keys. | Requires registering as a **Razorpay Technology Partner**, creating an OAuth application (`client_id`, `client_secret`), and receiving Razorpay approval for the SaaS business category. |
| **Razorpay Route (Linked Accounts)** | Officially documented for marketplaces splitting funds via RBI-compliant nodal/escrow accounts | **Not suitable for MVP** | Requires **₹40 lakh+ domestic annual turnover** (GST-3B verified) or ₹5 lakh export turnover, strict KYC onboarding per linked account, and use-case compliance approval. |
| **Arbitrary User-Pasted API Keys** | Not a recommended marketplace OAuth model | **Avoid in live production** | High security & compliance risk; not implemented as a live payment model. |

### Action Required Before Live Launch
1. Register Deal Closer as a **Razorpay Technology Partner** and obtain written confirmation that the freelancer workflow is permitted.
2. Obtain Partner OAuth `client_id` and `client_secret` and configure redirect URL `/api/integrations/razorpay/callback`.
3. Configure per-integration or partner webhook secret and verify `X-Razorpay-Signature` on raw bodies.
4. Keep `PAYMENT_MODE=test` until all approvals and KYC steps are complete.

---

## 3. Order Creation Flow (Server-Side)

Endpoint: `POST /api/payments/advance/create-order` and `POST /api/payments/balance/create-order`

1. Verify deal exists and caller is authorized (valid `publicToken` + OTP acceptance for advance; `balance_due` + final file exists for balance).
2. Read `advance_paise` or `balance_paise` directly from PostgreSQL (ignore any amount sent by client).
3. Verify `currency === 'INR'` and amount > 0.
4. Check for an existing `created`/`pending` order for the same `(deal_id, type)` to guarantee idempotency.
5. Call Razorpay Orders API (`POST https://api.razorpay.com/v1/orders`) using the approved adapter (Test Mode stub returns realistic `order_test_*` IDs clearly flagged as Test Mode).
6. Insert append-only row into `payments` with `status = 'created'`.
7. Return only `{ orderId, amountPaise, currency, mode, checkoutKeyId }`.

---

## 4. Webhook Verification Flow

Endpoint: `POST /api/webhooks/razorpay/[integrationId]`

1. Read the **exact raw request body** (`await request.text()`), never `request.json()` first.
2. Read `x-razorpay-signature` and `x-razorpay-event-id` headers.
3. Compute `HMAC-SHA256(rawBody, webhookSecret)` in hex and compare using `crypto.timingSafeEqual`.
4. Reject invalid signatures immediately with `401 Unauthorized`.
5. Insert `event_id` into `webhook_events`; if duplicate (`23505`), return `200 OK` with `{ duplicate: true }` (no side effects).
6. Parse JSON and handle `payment.captured`, `order.paid`, `payment.failed`, `refund.created`/`refund.processed`.
7. Cross-check `order_id`, `amount === expected_paise`, and `currency === 'INR'`.
8. Insert/record payment status (`captured` only when Razorpay confirms capture — **never** treat `authorized` as `captured`).
9. Invoke the deal state machine transition (`sent` → `active` on advance capture; `balance_due` → `completed` on balance capture, generating the receipt).
10. Update `webhook_events.processing_status` and return `200 OK`.

---

## 5. Payment State Machine

```text
created → pending → authorized → captured
                  ↘ failed
captured → refunded  (separate append-only refund row)
```

Only `captured` unlocks deal progression and final file downloads.
