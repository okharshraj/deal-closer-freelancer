# Deal Closer — Implementation Plan (`IMPLEMENTATION_PLAN.md`)

**Status:** All MVP code phases (1–6) implemented and verified locally. Live payments remain in **Test Mode** pending official Razorpay Technology Partner OAuth approval and live Supabase/Resend credentials.

---

## Phase 1 — Foundation ✅
- [x] Inspect environment & research official Razorpay integration models
- [x] Write master project documentation (10 spec files)
- [x] Author Supabase PostgreSQL migrations (`0001_initial_schema.sql`, `0002_rls_and_storage.sql`)
- [x] Install Node.js LTS & initialize Next.js 15 + TypeScript + Tailwind CSS project
- [x] Design system tokens, zero-flicker light/dark theme toggle, and `src/components/ui/*`
- [x] Redesigned interactive public marketing site (Framer Motion, hero simulator, INR split calculator, 7-step explorer, real verified Unsplash studio photography, global page transitions)
- [x] Auth pages (`/login`, `/signup`, `/forgot-password`, `/auth/callback`) & protected `/app` shell

## Phase 2 — Core Deal Workflow ✅
- [x] Authenticated Deal CRUD APIs (`GET/POST /api/deals`, `GET/PATCH /api/deals/[id]`, `publish`, `cancel`)
- [x] 6-step deal creation wizard wired to `POST /api/deals` with integer paise math
- [x] Freelancer deal detail page (`/app/deals/[id]`) with share link, WhatsApp link & activity timeline
- [x] Client Email OTP APIs (`otp/send`, `otp/verify`) with salted SHA-256 hash, 10-min expiry, max 5 attempts, rate limits
- [x] Immutable accepted terms snapshot + SHA-256 hash + consent evidence (`accept`)

## Phase 3 — Payments (Test Mode) ✅
- [x] Razorpay adapter (`src/lib/payments/razorpay.ts`) with Test Mode stub/API + live safety block
- [x] Idempotent server-side advance & balance order creation (`/api/payments/advance/create-order`, `/api/payments/balance/create-order`)
- [x] Raw-body HMAC-SHA256 webhook handler (`/api/webhooks/razorpay/[integrationId]`) with replay deduplication & state transitions (`sent` → `active`, `balance_due` → `completed` + automatic receipt issuance)

## Phase 4 — Protected Delivery & Revisions ✅
- [x] Upload validation helpers (`src/lib/storage/files.ts`): MIME allowlist, size limits, random object paths
- [x] Private storage uploads (`/api/deals/[id]/files/preview`, `/api/deals/[id]/files/final`)
- [x] Enforce both preview & final files exist before `active` → `review`
- [x] Revision request API (`/api/public/deals/[token]/revision`) bounded by `revision_limit`
- [x] Preview approval API (`/api/public/deals/[token]/approve`) → `balance_due`
- [x] Strict 5-minute signed URL download gate (`/api/deals/[id]/files/download`)

## Phase 5 — Receipts, Clients, Settings & Client Routes ✅
- [x] HMAC-SHA256 receipt generation service (`src/lib/domain/receipts.ts`)
- [x] Public receipt verification API (`/api/receipts/[code]/verify`) & UI (`/verify/[receiptCode]`)
- [x] Client sub-routes (`/d/[publicToken]`, `/review`, `/payment`, `/complete`)
- [x] Freelancer views (`/app/clients`, `/app/payments`, `/app/receipts`)
- [x] Settings suite (`/app/settings`, `/profile`, `/payments`, `/security`, `/preferences`)
- [x] Resend transactional email abstraction (`src/lib/email/resend.ts`)

## Phase 6 — Automated Tests & Production Readiness ✅ (Code)
- [x] `npm run typecheck` (`tsc --noEmit`) — 0 errors
- [x] `npm test` (`vitest run`) — 21/21 passing across 3 test suites
- [ ] External prerequisites before real-money launch:
  - Connect live Supabase project + run SQL migrations
  - Connect Resend verified domain for Email OTP
  - Complete **Razorpay Technology Partner OAuth approval**
  - Legal review of `/privacy` and `/terms` drafts
