-- =============================================================================
-- Deal Closer — Migration 0002: Row-Level Security (RLS) & Private Storage
-- =============================================================================

-- Enable RLS on EVERY table
alter table public.freelancers enable row level security;
alter table public.payment_integrations enable row level security;
alter table public.deals enable row level security;
alter table public.email_otps enable row level security;
alter table public.consents enable row level security;
alter table public.files enable row level security;
alter table public.revisions enable row level security;
alter table public.payments enable row level security;
alter table public.webhook_events enable row level security;
alter table public.receipts enable row level security;
alter table public.deal_activity enable row level security;
alter table public.subscriptions enable row level security;
alter table public.analytics_events enable row level security;

-- -----------------------------------------------------------------------------
-- freelancers: own profile only
-- -----------------------------------------------------------------------------
create policy "freelancers_select_own" on public.freelancers
  for select using (auth.uid() = id);

create policy "freelancers_insert_own" on public.freelancers
  for insert with check (auth.uid() = id);

create policy "freelancers_update_own" on public.freelancers
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- -----------------------------------------------------------------------------
-- payment_integrations: own row read/insert/update (never exposes secrets to browser)
-- -----------------------------------------------------------------------------
create policy "payment_integrations_select_own" on public.payment_integrations
  for select using (auth.uid() = freelancer_id);

-- Mutations go through server-side service role only

-- -----------------------------------------------------------------------------
-- deals: strictly owner-only for authenticated access
-- Public client views (/d/[token]) go through server-side service-role projection
-- so public users can NEVER enumerate deals or read private fields.
-- -----------------------------------------------------------------------------
create policy "deals_select_own" on public.deals
  for select using (auth.uid() = freelancer_id);

create policy "deals_insert_own" on public.deals
  for insert with check (auth.uid() = freelancer_id);

create policy "deals_update_own_draft" on public.deals
  for update using (auth.uid() = freelancer_id and status = 'draft')
  with check (auth.uid() = freelancer_id);

-- -----------------------------------------------------------------------------
-- email_otps: NO client access (server service-role only)
-- -----------------------------------------------------------------------------
-- Intentionally zero policies for anon/authenticated roles.

-- -----------------------------------------------------------------------------
-- consents: freelancer can read own deals' consents; inserts server-only
-- -----------------------------------------------------------------------------
create policy "consents_select_own" on public.consents
  for select using (
    exists (
      select 1 from public.deals d
      where d.id = consents.deal_id and d.freelancer_id = auth.uid()
    )
  );

-- -----------------------------------------------------------------------------
-- files: freelancer can read own deals' file metadata; writes/signed URLs server-only
-- -----------------------------------------------------------------------------
create policy "files_select_own" on public.files
  for select using (
    exists (
      select 1 from public.deals d
      where d.id = files.deal_id and d.freelancer_id = auth.uid()
    )
  );

-- -----------------------------------------------------------------------------
-- revisions: freelancer can read own deals' revisions
-- -----------------------------------------------------------------------------
create policy "revisions_select_own" on public.revisions
  for select using (
    exists (
      select 1 from public.deals d
      where d.id = revisions.deal_id and d.freelancer_id = auth.uid()
    )
  );

-- -----------------------------------------------------------------------------
-- payments: freelancer can read own ledger rows ONLY; inserts server-only
-- -----------------------------------------------------------------------------
create policy "payments_select_own" on public.payments
  for select using (auth.uid() = freelancer_id);

-- -----------------------------------------------------------------------------
-- webhook_events: NO browser access (server service-role only)
-- -----------------------------------------------------------------------------
-- Intentionally zero policies for anon/authenticated roles.

-- -----------------------------------------------------------------------------
-- receipts: freelancer can read own deals' receipts
-- Public /verify/[code] uses server-side safe projection endpoint.
-- -----------------------------------------------------------------------------
create policy "receipts_select_own" on public.receipts
  for select using (
    exists (
      select 1 from public.deals d
      where d.id = receipts.deal_id and d.freelancer_id = auth.uid()
    )
  );

-- -----------------------------------------------------------------------------
-- deal_activity: freelancer can read own deals' activity
-- -----------------------------------------------------------------------------
create policy "deal_activity_select_own" on public.deal_activity
  for select using (
    exists (
      select 1 from public.deals d
      where d.id = deal_activity.deal_id and d.freelancer_id = auth.uid()
    )
  );

-- -----------------------------------------------------------------------------
-- subscriptions: freelancer can read own subscription; mutations server-only
-- -----------------------------------------------------------------------------
create policy "subscriptions_select_own" on public.subscriptions
  for select using (auth.uid() = freelancer_id);

-- -----------------------------------------------------------------------------
-- analytics_events: NO browser read access (server writes only)
-- -----------------------------------------------------------------------------
-- Intentionally zero policies for anon/authenticated roles.

-- -----------------------------------------------------------------------------
-- Private Storage Buckets (no public permanent URLs)
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit)
values
  ('deal-previews', 'deal-previews', false, 104857600), -- 100 MB
  ('deal-finals',   'deal-finals',   false, 524288000), -- 500 MB
  ('avatars',       'avatars',       false, 5242880)    -- 5 MB
on conflict (id) do update set public = false;

-- Owners may read their own avatar objects; deal files are accessed ONLY via
-- server-side signed URLs generated after strict authorization checks.
create policy "avatars_select_own" on storage.objects
  for select using (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "avatars_insert_own" on storage.objects
  for insert with check (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
