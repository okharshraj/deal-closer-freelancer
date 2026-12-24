# Deal Closer — Security Architecture (`SECURITY.md`)

Deal Closer is a financial-workflow SaaS handling payment state transitions, client acceptance evidence, and gated file delivery. Security takes precedence over convenience.

---

## 1. Threat Model & Mitigations

| Threat | Mitigation |
|---|---|
| **Client spoofs payment success redirect** | Payments transition to `captured` **only** via verified server-side webhook (HMAC-SHA256 raw body) or authoritative Razorpay API fetch. Client redirects always show pending verification until server confirms. |
| **Tampered payment amount / currency** | Amounts are always read from Postgres in integer paise. Browser-submitted amounts are ignored. Webhook handler cross-checks `amount` and `currency` against the stored order. |
| **Webhook replay / duplicate events** | `webhook_events.event_id` is `UNIQUE`. Repeated deliveries return `200 OK` safely without duplicating state transitions or receipts. |
| **Unauthorized final file download** | `deal-finals` bucket is private. `/api/deals/[id]/files/download` verifies deal ownership OR (`publicToken` matches AND `status === 'completed'` AND verified `balance` payment exists with `status === 'captured'`). Returns a 5-minute signed URL. |
| **Cross-tenant data access (IDOR)** | Every authenticated route checks `deal.freelancer_id === user.id`. Supabase RLS provides defense-in-depth at the DB layer. |
| **Deal enumeration** | Public client URLs use 256-bit CSPRNG `public_token`. Public endpoints never list deals or expose internal integer/UUID keys. |
| **OTP brute force / leakage** | 6-digit OTPs generated with `crypto.randomInt`. Stored as SHA-256 hash with per-challenge salt. Expires in 10 min. Max 5 attempts. Rate limited per token & IP. Never logged. |
| **Post-acceptance term tampering** | Postgres trigger blocks updates to scope, deliverables, price, revision limit, or due date once `accepted_terms_hash` is set. |
| **Receipt tampering** | Receipt fields are signed with HMAC-SHA256 using `RECEIPT_HMAC_SECRET`. `/verify/[code]` recomputes and verifies with `crypto.timingSafeEqual`. |
| **Secret leakage** | All secrets (`SUPABASE_SERVICE_ROLE_KEY`, `RAZORPAY_WEBHOOK_SECRET`, `APP_ENCRYPTION_KEY`, `RECEIPT_HMAC_SECRET`, `RESEND_API_KEY`) are server-only env vars. Never prefixed with `NEXT_PUBLIC_`. |
| **Malicious file uploads** | Server checks MIME type allowlist, size limits, and file magic bytes where practical. Files served with `Content-Disposition: attachment` for final deliverables. |

---

## 2. Encryption & Secrets

- If per-freelancer OAuth tokens are stored (after Razorpay Technology Partner approval), encrypt at rest with **AES-256-GCM** using `APP_ENCRYPTION_KEY` (32-byte key stored in env/secret manager).
- Include random 12-byte IV and store authentication tag; verify tag on decrypt.
- Support key rotation by versioning ciphertext (`v1:<iv>:<tag>:<ciphertext>`).
- Never log decrypted tokens, API secrets, webhook secrets, passwords, OTPs, or signed URLs.

---

## 3. Sensitive Headers & Browser Hardening

Configured in `next.config.ts`:
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- Strict Transport Security (HSTS) enabled in production (HTTPS).

---

## 4. Logging Policy

Structured logs record event names, deal IDs, status transitions, and sanitized error codes. **Never log:**
- Passwords or password reset tokens
- Plaintext OTPs
- Razorpay key secrets / OAuth tokens / webhook secrets
- Full signed download URLs
- Raw client PII beyond masked identifiers where unnecessary

---

## 5. Account Deletion & Retention

- Freelancers can submit an account deletion request in `/app/settings/security`.
- Completed deal files follow a configurable 30-day retention policy (`FILE_RETENTION_DAYS=30`) with prior notice and logged deletion jobs.
- Financial/consent ledger records must be retained per applicable Indian tax/accounting obligations before anonymizing personal data.
