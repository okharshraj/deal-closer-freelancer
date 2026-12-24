# Deal Closer — System Architecture (`ARCHITECTURE.md`)

**Architecture style:** Modular monolith (Next.js App Router + TypeScript + Supabase)  
**Target deployment:** Vercel (or Node.js-compatible host) + Supabase (Postgres, Auth, Storage)

---

## 1. High-Level Diagram

```text
┌─────────────────────────────────────────────────────────────────┐
│                         Client / Browser                        │
│  Public Marketing │ Freelancer App (/app) │ Client Deal (/d/*)  │
└───────────────┬───────────────┬───────────────────┬─────────────┘
                │               │                   │
                ▼               ▼                   ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Next.js App Router Server                    │
│  - Server Components (initial data fetching, auth redirects)    │
│  - Route Handlers (/api/**) with Zod validation & rate limits   │
│  - Domain Services: deals, state-machine, otp, payments,        │
│    storage, receipts, notifications, analytics                  │
│  - Middleware (session refresh, theme cookie, protected routes) │
└───────┬───────────────────────┬───────────────────┬─────────────┘
        │                       │                   │
        ▼                       ▼                   ▼
┌───────────────┐     ┌─────────────────┐   ┌────────────────────┐
│   Supabase    │     │    Razorpay     │   │  Resend (Email)    │
│ - Postgres    │     │ - Orders API    │   │ - Email OTP        │
│ - RLS         │     │ - Checkout.js   │   │ - Deal invites     │
│ - Auth        │     │ - Webhooks      │   │ - Payment updates  │
│ - Private S3  │     │   (HMAC-SHA256) │   │   (graceful log    │
│   Buckets     │     │   [Test Mode]   │   │    when unconfig.) │
└───────────────┘     └─────────────────┘   └────────────────────┘
```

---

## 2. Folder Structure

```text
deal-closer/
├── docs / root *.md            # Master specifications & runbooks
├── supabase/
│   └── migrations/
│       ├── 0001_initial_schema.sql
│       └── 0002_rls_and_storage.sql
├── src/
│   ├── app/
│   │   ├── (marketing)/        # /, /features, /how-it-works, /pricing, /security, /contact, /privacy, /terms
│   │   ├── (auth)/             # /login, /signup, /forgot-password, /auth/callback
│   │   ├── app/                # Protected freelancer dashboard (/app/**)
│   │   ├── d/[publicToken]/    # Unauthenticated client flow (review, payment, complete)
│   │   ├── verify/[receiptCode]/ # Public receipt verification
│   │   └── api/                # REST Route Handlers (Zod-validated)
│   ├── components/
│   │   ├── ui/                 # Reusable design system primitives
│   │   ├── layout/             # Nav, sidebar, mobile menu, theme toggle
│   │   ├── marketing/          # Hero demo card, sections, footer
│   │   ├── deals/              # Wizard, table, timeline, state badges
│   │   └── client/             # OTP gate, terms review, preview/revision UI
│   ├── lib/
│   │   ├── supabase/           # browser.ts, server.ts, admin.ts (server-only)
│   │   ├── domain/             # money.ts, state-machine.ts, terms.ts, receipts.ts
│   │   ├── security/           # crypto.ts, otp.ts, rate-limit.ts, tokens.ts
│   │   ├── payments/           # razorpay.ts (interface + Test Mode adapter), webhook.ts
│   │   ├── email/              # resend.ts (notification abstraction)
│   │   └── validation/         # Zod schemas shared across API and forms
│   └── middleware.ts           # Supabase SSR session refresh & /app guard
└── tests/                      # Unit, security, webhook, state-machine & auth tests
```

---

## 3. Core Technical Decisions

1. **Integer Paise Everywhere:** All monetary values are stored and computed in integer paise (`total_paise`, `advance_paise`, `balance_paise`). Floating-point rupees are only used at display time (`Intl.NumberFormat('en-IN')`).
2. **Server-Authoritative State Machine:** `src/lib/domain/state-machine.ts` defines the single source of truth for allowed transitions and preconditions. API routes invoke transitions atomically inside Postgres queries/checks.
3. **Immutable Accepted Terms:** Publishing a deal freezes its terms draft; client acceptance records a canonical JSON `accepted_terms_snapshot`, its SHA-256 `accepted_terms_hash`, and an append-only row in `consents`.
4. **Dual-Layer Access Control:** Next.js server routes verify session, ownership, and deal state **and** Postgres Row-Level Security (RLS) enforces isolation at the database layer. The Supabase service-role client (`admin.ts`) is strictly server-only (`import 'server-only'`) and never imported by client components.
5. **Private Storage + Short-Lived Signed URLs:** Preview and final deliverables live in private Supabase Storage buckets under UUID/random paths. Download URLs are signed for 300 seconds (5 minutes) only after server authorization checks.
6. **Provider Abstraction for Payments & Email:** Both Razorpay and Resend sit behind clean server-side interfaces so unit/integration tests run deterministically without live network calls or real credentials.
7. **Graceful Local/Preview Mode:** When optional env vars (e.g., `RESEND_API_KEY`, `RAZORPAY_WEBHOOK_SECRET`) are missing in development, features fail loudly and safely with clear status messaging instead of faking success.

---

## 4. API Surface

### Deals (Authenticated Freelancer)
- `POST /api/deals` — create draft deal (server computes paise amounts)
- `GET /api/deals` — paginated list with search, status filter, sort
- `GET /api/deals/[id]` — full deal detail with payments, files, revisions, activity
- `PATCH /api/deals/[id]` — draft-only edits
- `POST /api/deals/[id]/publish` — `draft` → `sent`, generate `public_token`
- `POST /api/deals/[id]/cancel` — permitted cancellation transition

### Client Flow (Public Token Scoped)
- `POST /api/public/deals/[token]/otp/send` — generate 6-digit OTP, store hash, send via email
- `POST /api/public/deals/[token]/otp/verify` — verify hash, track attempts/expiry, issue short-lived acceptance token
- `POST /api/public/deals/[token]/accept` — require verified OTP session, snapshot immutable terms & insert consent
- `POST /api/public/deals/[token]/revision` — record revision message, increment `revisions_used` if within limit
- `POST /api/public/deals/[token]/approve` — client preview approval (`review` → `balance_due`)

### Payments (Server-Authoritative)
- `POST /api/payments/advance/create-order` — verify terms accepted, create order on Razorpay (or Test Mode adapter)
- `POST /api/payments/balance/create-order` — verify `balance_due` & final file exists, create order
- `POST /api/webhooks/razorpay/[integrationId]` — raw-body HMAC-SHA256 verification, deduplication, state transition

### Files (Private Storage)
- `POST /api/deals/[id]/files/preview` — validate MIME/size, upload to private bucket
- `POST /api/deals/[id]/files/final` — validate MIME/size, upload to private bucket
- `POST /api/deals/[id]/files/download` — authorize owner OR completed client token, return 5-min signed URL

### Receipts (Public Safe Projection)
- `GET /api/receipts/[code]/verify` — verify HMAC integrity, return non-sensitive projection only
