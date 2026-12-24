# Deal Closer — Deployment Guide (`DEPLOYMENT.md`)

**Important:** This guide covers staging/Test Mode deployment. Do **not** switch `PAYMENT_MODE=live` until Razorpay Technology Partner / OAuth approval and legal review of Terms/Privacy policies are complete.

---

## 1. Third-Party Accounts Required

1. **Supabase** (PostgreSQL + Auth + Private Storage)
2. **Vercel** (or any Node.js 20+ host supporting Next.js App Router)
3. **Resend** (transactional email for OTPs and deal notifications — requires verified domain for production)
4. **Razorpay** (Test Mode account for development; **Technology Partner OAuth application** required before live multi-freelancer payments)

---

## 2. Database Setup

1. Create a Supabase project (choose `ap-south-1` Mumbai region for Indian latency).
2. Run migrations in order via Supabase CLI or SQL Editor:
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/migrations/0002_rls_and_storage.sql`
3. Verify RLS is enabled on every table (`SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public';`).
4. Confirm storage buckets `deal-previews` and `deal-finals` have **Public = false**.

---

## 3. Environment Variables

Copy `.env.example` to `.env.local` (development) or configure in Vercel Project Settings (production). Generate 32-byte random hex secrets for `APP_ENCRYPTION_KEY` and `RECEIPT_HMAC_SECRET`.

Never commit `.env.local` or real secrets to Git.

---

## 4. Build & Verify

```bash
npm install
npm run typecheck
npm run lint
npm test
npm run build
```

---

## 5. Post-Deployment Checklist

- [ ] Verify HTTPS and HSTS headers are active.
- [ ] Configure Supabase Auth Redirect URLs (`https://your-domain.com/auth/callback`).
- [ ] Configure Resend sender domain (SPF/DKIM/DMARC).
- [ ] Configure Razorpay Test Mode webhook endpoint pointing to `https://your-domain.com/api/webhooks/razorpay/default`.
- [ ] Test full workflow end-to-end on mobile and desktop in both themes.
- [ ] Enable automated daily Supabase database backups (PITR recommended for production).
- [ ] Have qualified Indian legal counsel review `/privacy`, `/terms`, refund, and DPDP data retention notices before live launch.
