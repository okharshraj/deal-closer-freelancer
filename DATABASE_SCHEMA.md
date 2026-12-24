# Deal Closer — Database Schema (`DATABASE_SCHEMA.md`)

**Engine:** PostgreSQL 15+ (Supabase)  
**Migrations:** `supabase/migrations/0001_initial_schema.sql`, `supabase/migrations/0002_rls_and_storage.sql`

---

## 1. Design Principles

- **Money in integer paise (`bigint` / `integer`):** Never use `float`/`numeric` ambiguity for INR calculation. `total_paise = advance_paise + balance_paise` enforced via `CHECK` constraint.
- **Append-only audit records:** `payments`, `consents`, `receipts`, `deal_activity`, and `webhook_events` are immutable via PostgreSQL rules/triggers (no updates overwriting history; refunds are separate rows).
- **Immutability after acceptance:** A PostgreSQL trigger blocks changes to commercial fields on `deals` once `accepted_terms_hash IS NOT NULL`.
- **Unguessable public tokens:** `deals.public_token` is generated with 256 bits of CSPRNG entropy (hex/base64url). Public receipt codes are similarly random.
- **Strict RLS everywhere:** Every table has `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;`.

---

## 2. Core Tables

| Table | Purpose | Key Constraints |
|---|---|---|
| `freelancers` | Freelancer profile mapped 1:1 to `auth.users(id)` | PK `id` refs `auth.users`, `country` default `'IN'`, `currency` default `'INR'` |
| `payment_integrations` | Razorpay connection metadata & status | `freelancer_id` FK, `mode` (`test`/`live`), never stores plaintext secrets |
| `deals` | Core deal record & lifecycle state | `public_token` UNIQUE, `CHECK (total_paise = advance_paise + balance_paise)`, `CHECK (revisions_used <= revision_limit)` |
| `email_otps` | Hashed 6-digit client OTP challenges | Stores `otp_hash` only, `expires_at`, `attempts`, `max_attempts = 5`, `consumed_at` |
| `consents` | Immutable client acceptance evidence | Append-only; `terms_hash`, `accepted_at`, `ip_address`, `user_agent` |
| `files` | Private storage metadata for `preview` and `final` | `kind IN ('preview','final')`, `storage_path` UNIQUE, `size_bytes > 0` |
| `revisions` | Client revision requests & freelancer responses | `revision_number`, `message`, `created_at` |
| `payments` | Append-only payment & refund ledger | `type IN ('advance','balance','refund')`, `status IN ('created','pending','authorized','captured','failed','refunded')`, UNIQUE `(order_id, payment_id)` where not null |
| `webhook_events` | Idempotency log for Razorpay webhooks | `event_id` UNIQUE, `processing_status`, `result` |
| `receipts` | Verifiable completion receipts | `code` UNIQUE, `hmac` SHA-256 tamper check |
| `deal_activity` | Real backend-generated audit timeline | Append-only; `actor_type`, `event_type`, `metadata jsonb` |
| `subscriptions` | Server-enforced plan & monthly limits | `plan IN ('free','pro')`, `status` |
| `analytics_events` | Non-PII product funnel events | `event_name`, `freelancer_id` nullable, `metadata jsonb` |

---

## 3. Indexes

- `deals(freelancer_id, created_at DESC)` — dashboard pagination
- `deals(freelancer_id, status)` — status filters
- `deals(public_token)` — client deal lookup
- `deals(freelancer_id, client_email)` — client aggregation view
- `payments(deal_id, recorded_at DESC)` — payment history
- `payments(order_id)` — webhook lookup
- `webhook_events(event_id)` — fast deduplication
- `receipts(code)` — public verification lookup
- `deal_activity(deal_id, created_at DESC)` — deal timeline

---

## 4. Storage Buckets (Private)

| Bucket | Public? | Access Rule | Max Size (MVP) |
|---|---|---|---|
| `deal-previews` | **No** | Server-signed URL only (owner or active client token) | 100 MB |
| `deal-finals` | **No** | Server-signed URL only (owner or completed + verified balance client) | 500 MB |
| `avatars` | No / Signed | Authenticated owner write | 5 MB |

Object paths follow `{freelancer_id}/{deal_id}/{kind}/{random_uuid}.{ext}` — never predictable client filenames.
