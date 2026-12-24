-- =============================================================================
-- Deal Closer — Migration 0001: Initial Schema, Constraints, Indexes & Triggers
-- Engine: PostgreSQL 15+ (Supabase)
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- Utility: auto-update updated_at
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 1. freelancers (1:1 with auth.users)
-- -----------------------------------------------------------------------------
create table if not exists public.freelancers (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 120),
  business_name text not null check (char_length(trim(business_name)) between 1 and 120),
  email text not null unique check (position('@' in email) > 1),
  category text not null default 'video_editing'
    check (category in ('video_editing', 'graphic_design', 'thumbnail_design', 'motion_graphics', 'other')),
  avatar_path text,
  country text not null default 'IN' check (char_length(country) = 2),
  currency text not null default 'INR' check (currency = 'INR'),
  timezone text not null default 'Asia/Kolkata',
  onboarding_completed boolean not null default false,
  email_preferences jsonb not null default '{"deal_activity": true, "payments": true, "revisions": true}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_freelancers_updated_at
  before update on public.freelancers
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 2. payment_integrations (NO plaintext secrets ever stored)
-- -----------------------------------------------------------------------------
create table if not exists public.payment_integrations (
  id uuid primary key default gen_random_uuid(),
  freelancer_id uuid not null unique references public.freelancers(id) on delete cascade,
  provider text not null default 'razorpay' check (provider = 'razorpay'),
  mode text not null default 'test' check (mode in ('test', 'live')),
  status text not null default 'not_connected'
    check (status in ('not_connected', 'pending_approval', 'connected', 'disconnected', 'error')),
  external_account_id text,
  -- AES-256-GCM versioned ciphertext (only populated after official OAuth approval)
  encrypted_oauth_token text,
  last_verified_at timestamptz,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_payment_integrations_updated_at
  before update on public.payment_integrations
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 3. deals
-- -----------------------------------------------------------------------------
create table if not exists public.deals (
  id uuid primary key default gen_random_uuid(),
  deal_ref text not null unique default ('DC-' || upper(substr(encode(gen_random_bytes(5), 'hex'), 1, 8))),
  public_token text unique check (public_token is null or char_length(public_token) >= 32),
  freelancer_id uuid not null references public.freelancers(id) on delete restrict,

  -- Client info
  client_name text not null check (char_length(trim(client_name)) between 1 and 120),
  client_email text not null check (position('@' in client_email) > 1),

  -- Project details
  project_title text not null check (char_length(trim(project_title)) between 1 and 180),
  description text not null default '',
  scope text not null check (char_length(trim(scope)) >= 1),
  deliverables text not null check (char_length(trim(deliverables)) >= 1),
  category text not null default 'video_editing'
    check (category in ('video_editing', 'graphic_design', 'thumbnail_design', 'motion_graphics', 'other')),
  due_date date,

  -- Financial terms in integer paise (INR)
  currency text not null default 'INR' check (currency = 'INR'),
  total_paise integer not null check (total_paise >= 10000 and total_paise <= 50000000), -- ₹100 to ₹5,00,000
  advance_paise integer not null check (advance_paise > 0),
  balance_paise integer not null check (balance_paise >= 0),
  constraint chk_deals_amounts_sum check (total_paise = advance_paise + balance_paise),

  -- Revisions
  revision_limit integer not null default 2 check (revision_limit between 0 and 10),
  revisions_used integer not null default 0 check (revisions_used >= 0),
  constraint chk_deals_revisions check (revisions_used <= revision_limit),

  -- Terms & cancellation
  cancellation_terms text not null default '',
  terms_text text not null default '',

  -- Lifecycle state machine
  status text not null default 'draft'
    check (status in ('draft', 'sent', 'active', 'review', 'balance_due', 'completed', 'cancelled', 'expired')),

  -- Immutable accepted snapshot (set once upon client OTP acceptance)
  accepted_terms_snapshot jsonb,
  accepted_terms_hash text,
  accepted_at timestamptz,
  published_at timestamptz,
  completed_at timestamptz,
  cancelled_at timestamptz,
  cancellation_reason text,
  expires_at timestamptz,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_deals_freelancer_created on public.deals(freelancer_id, created_at desc);
create index idx_deals_freelancer_status on public.deals(freelancer_id, status);
create index idx_deals_freelancer_client_email on public.deals(freelancer_id, lower(client_email));
create index idx_deals_public_token on public.deals(public_token) where public_token is not null;

create trigger trg_deals_updated_at
  before update on public.deals
  for each row execute function public.set_updated_at();

-- Enforce immutability of commercial terms after client acceptance
create or replace function public.enforce_deal_terms_immutability()
returns trigger
language plpgsql
as $$
begin
  if old.accepted_terms_hash is not null then
    if (
      new.client_name is distinct from old.client_name or
      new.client_email is distinct from old.client_email or
      new.project_title is distinct from old.project_title or
      new.description is distinct from old.description or
      new.scope is distinct from old.scope or
      new.deliverables is distinct from old.deliverables or
      new.due_date is distinct from old.due_date or
      new.currency is distinct from old.currency or
      new.total_paise is distinct from old.total_paise or
      new.advance_paise is distinct from old.advance_paise or
      new.balance_paise is distinct from old.balance_paise or
      new.revision_limit is distinct from old.revision_limit or
      new.cancellation_terms is distinct from old.cancellation_terms or
      new.terms_text is distinct from old.terms_text or
      new.accepted_terms_snapshot is distinct from old.accepted_terms_snapshot or
      new.accepted_terms_hash is distinct from old.accepted_terms_hash
    ) then
      raise exception 'Accepted commercial terms are immutable. Create a new deal for any scope or price changes.';
    end if;
  end if;
  return new;
end;
$$;

create trigger trg_deals_immutable_terms
  before update on public.deals
  for each row execute function public.enforce_deal_terms_immutability();

-- -----------------------------------------------------------------------------
-- 4. email_otps (hashed only — never store plaintext OTP)
-- -----------------------------------------------------------------------------
create table if not exists public.email_otps (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid not null references public.deals(id) on delete cascade,
  email text not null,
  otp_salt text not null,
  otp_hash text not null,
  attempts integer not null default 0 check (attempts >= 0),
  max_attempts integer not null default 5 check (max_attempts > 0),
  expires_at timestamptz not null,
  consumed_at timestamptz,
  invalidated_at timestamptz,
  created_at timestamptz not null default now()
);

create index idx_email_otps_deal_email on public.email_otps(deal_id, lower(email), created_at desc);

-- -----------------------------------------------------------------------------
-- 5. consents (append-only acceptance evidence)
-- -----------------------------------------------------------------------------
create table if not exists public.consents (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid not null references public.deals(id) on delete restrict,
  client_email text not null,
  terms_hash text not null,
  accepted_at timestamptz not null default now(),
  ip_address inet,
  user_agent text
);

create index idx_consents_deal on public.consents(deal_id, accepted_at desc);

-- -----------------------------------------------------------------------------
-- 6. files (metadata for private object storage)
-- -----------------------------------------------------------------------------
create table if not exists public.files (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid not null references public.deals(id) on delete restrict,
  kind text not null check (kind in ('preview', 'final')),
  storage_bucket text not null check (storage_bucket in ('deal-previews', 'deal-finals')),
  storage_path text not null unique,
  file_name text not null,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes > 0),
  version integer not null default 1 check (version >= 1),
  deleted_at timestamptz,
  uploaded_at timestamptz not null default now()
);

create index idx_files_deal_kind on public.files(deal_id, kind, uploaded_at desc);

-- -----------------------------------------------------------------------------
-- 7. revisions
-- -----------------------------------------------------------------------------
create table if not exists public.revisions (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid not null references public.deals(id) on delete restrict,
  revision_number integer not null check (revision_number >= 1),
  message text not null check (char_length(trim(message)) between 1 and 2000),
  freelancer_note text,
  created_at timestamptz not null default now(),
  unique (deal_id, revision_number)
);

create index idx_revisions_deal on public.revisions(deal_id, created_at desc);

-- -----------------------------------------------------------------------------
-- 8. payments (append-only ledger; refunds create separate rows)
-- -----------------------------------------------------------------------------
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid not null references public.deals(id) on delete restrict,
  freelancer_id uuid not null references public.freelancers(id) on delete restrict,
  type text not null check (type in ('advance', 'balance', 'refund')),
  mode text not null default 'test' check (mode in ('test', 'live')),
  order_id text not null,
  payment_id text,
  amount_paise integer not null check (amount_paise > 0),
  currency text not null default 'INR' check (currency = 'INR'),
  status text not null check (status in ('created', 'pending', 'authorized', 'captured', 'failed', 'refunded')),
  provider_event_id text,
  failure_reason text,
  recorded_at timestamptz not null default now()
);

create index idx_payments_deal on public.payments(deal_id, recorded_at desc);
create index idx_payments_freelancer on public.payments(freelancer_id, recorded_at desc);
create index idx_payments_order on public.payments(order_id);
create unique index uq_payments_order_payment_status
  on public.payments(order_id, payment_id, status)
  where payment_id is not null;

-- -----------------------------------------------------------------------------
-- 9. webhook_events (idempotency & audit log)
-- -----------------------------------------------------------------------------
create table if not exists public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  event_id text not null unique,
  integration_id text not null,
  freelancer_id uuid references public.freelancers(id) on delete set null,
  event_type text not null,
  processing_status text not null default 'received'
    check (processing_status in ('received', 'processed', 'ignored', 'failed')),
  result text,
  received_at timestamptz not null default now(),
  processed_at timestamptz
);

create index idx_webhook_events_received on public.webhook_events(received_at desc);

-- -----------------------------------------------------------------------------
-- 10. receipts (append-only, HMAC tamper-evident)
-- -----------------------------------------------------------------------------
create table if not exists public.receipts (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid not null unique references public.deals(id) on delete restrict,
  code text not null unique check (char_length(code) >= 24),
  advance_payment_id uuid references public.payments(id) on delete restrict,
  balance_payment_id uuid references public.payments(id) on delete restrict,
  total_paise integer not null check (total_paise > 0),
  advance_paise integer not null check (advance_paise > 0),
  balance_paise integer not null check (balance_paise >= 0),
  freelancer_business_name text not null,
  masked_client_name text not null,
  deal_ref text not null,
  project_title text not null,
  hmac text not null,
  issued_at timestamptz not null default now()
);

create index idx_receipts_code on public.receipts(code);

-- -----------------------------------------------------------------------------
-- 11. deal_activity (append-only timeline)
-- -----------------------------------------------------------------------------
create table if not exists public.deal_activity (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid not null references public.deals(id) on delete cascade,
  actor_type text not null check (actor_type in ('freelancer', 'client', 'system', 'webhook')),
  event_type text not null,
  summary text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index idx_deal_activity_deal on public.deal_activity(deal_id, created_at desc);

-- -----------------------------------------------------------------------------
-- 12. subscriptions (server-enforced plan limits)
-- -----------------------------------------------------------------------------
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  freelancer_id uuid not null unique references public.freelancers(id) on delete cascade,
  plan text not null default 'free' check (plan in ('free', 'pro')),
  status text not null default 'active' check (status in ('active', 'past_due', 'cancelled')),
  monthly_completed_limit integer not null default 2,
  current_period_start timestamptz not null default date_trunc('month', now()),
  current_period_end timestamptz not null default (date_trunc('month', now()) + interval '1 month'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_subscriptions_updated_at
  before update on public.subscriptions
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 13. analytics_events (non-PII funnel telemetry)
-- -----------------------------------------------------------------------------
create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  freelancer_id uuid references public.freelancers(id) on delete set null,
  event_name text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index idx_analytics_events_name on public.analytics_events(event_name, created_at desc);

-- -----------------------------------------------------------------------------
-- Append-only guard for immutable audit/ledger tables
-- -----------------------------------------------------------------------------
create or replace function public.prevent_row_mutation()
returns trigger
language plpgsql
as $$
begin
  raise exception 'Table % is append-only. Updates and deletes are prohibited.', tg_table_name;
end;
$$;

create trigger trg_consents_append_only
  before update or delete on public.consents
  for each row execute function public.prevent_row_mutation();

create trigger trg_payments_append_only
  before update or delete on public.payments
  for each row execute function public.prevent_row_mutation();

create trigger trg_receipts_append_only
  before update or delete on public.receipts
  for each row execute function public.prevent_row_mutation();

create trigger trg_deal_activity_append_only
  before update or delete on public.deal_activity
  for each row execute function public.prevent_row_mutation();
