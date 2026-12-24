-- VIVORA SMFP 01 — Normalized Multi-Tenant PostgreSQL Schema (Supabase Ready)
-- Enables UUID generation and Row Level Security across tenant & sensitive tables.

create extension if not exists "pgcrypto";
create extension if not exists "btree_gist";

-- 1. Identity & Profiles
create table if not exists profiles (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  full_name text not null,
  phone text,
  locale text not null default 'vi-VN' check (locale in ('vi-VN','en','zh-CN','ja-JP','ko-KR')),
  onboarding_persona text not null default 'customer',
  email_verified boolean not null default false,
  mfa_enabled boolean not null default false,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Organizations & Multi-Branch Tenancy
create table if not exists organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  legal_name text not null,
  industry_code text not null,
  org_type text not null,
  city text not null,
  district text,
  verification_status text not null default 'unverified'
    check (verification_status in ('unverified','submitted','under_review','verified','rejected','expired','suspended')),
  is_demo_synthetic boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists branches (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  name text not null,
  city text not null,
  address text not null,
  phone text,
  open_time text not null default '09:00',
  close_time text not null default '21:00',
  room_count int not null default 1 check (room_count >= 0),
  created_at timestamptz not null default now()
);

-- 3. RBAC (36 business roles)
create table if not exists roles (
  id text primary key, -- R01..R36
  code text unique not null,
  role_group text not null,
  is_privileged boolean not null default false,
  requires_verification boolean not null default false
);

create table if not exists permissions (
  code text primary key,
  description text not null
);

create table if not exists role_permissions (
  role_id text references roles(id) on delete cascade,
  permission_code text references permissions(code) on delete cascade,
  primary key (role_id, permission_code)
);

create table if not exists user_role_assignments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  role_id text not null references roles(id),
  organization_id uuid references organizations(id) on delete cascade,
  branch_id uuid references branches(id) on delete cascade,
  verified_attribute boolean not null default false,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

-- 4. Master Data: Industries & Services
create table if not exists industries (
  code text primary key, -- IND01..IND36
  domain text not null,
  is_active boolean not null default false,
  is_regulated boolean not null default false,
  names jsonb not null default '{}'::jsonb
);

create table if not exists services (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  branch_id uuid not null references branches(id) on delete cascade,
  industry_code text not null references industries(code),
  duration_minutes int not null check (duration_minutes > 0),
  prep_minutes int not null default 0,
  buffer_minutes int not null default 0,
  price_vnd bigint not null check (price_vnd >= 0),
  deposit_vnd bigint not null default 0 check (deposit_vnd >= 0),
  is_regulated boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists service_translations (
  service_id uuid references services(id) on delete cascade,
  locale text not null,
  name text not null,
  description text not null,
  primary key (service_id, locale)
);

create table if not exists professional_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete set null,
  organization_id uuid not null references organizations(id) on delete cascade,
  branch_id uuid not null references branches(id) on delete cascade,
  full_name text not null,
  role_id text not null references roles(id),
  years_experience int not null default 0,
  verification_status text not null default 'unverified'
);

-- 5. Appointments (with concurrency-safe overlap check)
create table if not exists appointments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  branch_id uuid not null references branches(id) on delete cascade,
  service_id uuid not null references services(id),
  professional_id uuid not null references professional_profiles(id),
  user_id uuid not null references profiles(id),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'confirmed'
    check (status in ('draft','pending','confirmed','checked_in','in_progress','completed','cancelled','no_show','refunded')),
  base_price_vnd bigint not null check (base_price_vnd >= 0),
  discount_vnd bigint not null default 0 check (discount_vnd >= 0),
  final_price_vnd bigint not null check (final_price_vnd >= 0),
  promotion_code text,
  payment_status text not null default 'unpaid',
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

-- Prevent double-booking active appointments for the same professional (idempotent)
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'no_double_booking'
  ) then
    alter table appointments
      add constraint no_double_booking
      exclude using gist (
        professional_id with =,
        tstzrange(starts_at, ends_at) with &&
      ) where (status not in ('cancelled', 'refunded', 'no_show'));
  end if;
end $$;

-- 6. Commercial CRM (Strictly excludes sensitive clinical data)
create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  user_id uuid references profiles(id) on delete set null,
  full_name text not null,
  email text not null,
  phone text,
  segment text not null default 'new',
  total_spent_vnd bigint not null default 0,
  marketing_consent boolean not null default false,
  service_notes text,
  unique (organization_id, email)
);

-- 7. Commerce & Inventory
create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  sku text unique not null,
  brand text not null,
  category text not null,
  price_vnd bigint not null check (price_vnd >= 0),
  stock_qty int not null default 0 check (stock_qty >= 0),
  is_regulated boolean not null default false,
  names jsonb not null default '{}'::jsonb,
  ingredients jsonb not null default '{}'::jsonb
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id),
  user_id uuid not null references profiles(id),
  subtotal_vnd bigint not null check (subtotal_vnd >= 0),
  discount_vnd bigint not null default 0 check (discount_vnd >= 0),
  total_vnd bigint not null check (total_vnd >= 0),
  payment_method text not null,
  payment_status text not null default 'pending_verification',
  status text not null default 'pending',
  shipping_address text not null,
  created_at timestamptz not null default now()
);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid not null references products(id),
  qty int not null check (qty > 0),
  unit_price_vnd bigint not null check (unit_price_vnd >= 0)
);

-- 8. Promotions & Append-Only Loyalty Ledger
create table if not exists promotions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references organizations(id) on delete cascade,
  template_code text not null, -- P01..P40
  rule_type text not null,
  code text unique not null,
  discount_percent int check (discount_percent between 0 and 100),
  discount_amount_vnd bigint check (discount_amount_vnd >= 0),
  max_discount_vnd bigint check (max_discount_vnd >= 0),
  min_transaction_vnd bigint not null default 0,
  budget_vnd bigint not null check (budget_vnd >= 0),
  spent_budget_vnd bigint not null default 0 check (spent_budget_vnd >= 0),
  usage_limit int not null default 100,
  used_count int not null default 0,
  is_active boolean not null default true,
  regulated_blocked boolean not null default true,
  start_date date not null,
  end_date date not null
);

create table if not exists loyalty_accounts (
  user_id uuid primary key references profiles(id) on delete cascade,
  available_points bigint not null default 0 check (available_points >= 0),
  pending_points bigint not null default 0 check (pending_points >= 0),
  reserved_points bigint not null default 0 check (reserved_points >= 0),
  lifetime_earned bigint not null default 0,
  annual_eligible_spend_vnd bigint not null default 0,
  tier_id text not null default 'classic',
  referral_code text unique not null,
  updated_at timestamptz not null default now()
);

create table if not exists loyalty_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references loyalty_accounts(user_id),
  idempotency_key text not null,
  tx_type text not null check (tx_type in ('earn','redeem','reverse','expire','adjustment')),
  points_delta bigint not null,
  balance_after bigint not null check (balance_after >= 0),
  source_type text not null,
  source_id text not null,
  created_at timestamptz not null default now(),
  unique (user_id, idempotency_key)
);

-- 9. Separated Sensitive Care Records (My Life 360) & Family Groups
create table if not exists care_routines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  dimension text not null,
  title text not null,
  schedule text not null,
  completed_today boolean not null default false,
  archived boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists family_groups (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references profiles(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists family_permissions (
  id uuid primary key default gen_random_uuid(),
  family_group_id uuid not null references family_groups(id) on delete cascade,
  member_name text not null,
  relation text not null,
  delegated_booking boolean not null default true,
  sensitive_access_granted boolean not null default false check (sensitive_access_granted = false)
);

-- 10. Trust, Feature Flags & Audit Trail
create table if not exists verification_requests (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null,
  entity_id uuid not null,
  status text not null default 'submitted',
  document_label text not null,
  reviewer_notes text,
  submitted_at timestamptz not null default now()
);

create table if not exists feature_flags (
  id text primary key, -- V01..V20
  enabled_in_demo boolean not null default false,
  enabled_in_official boolean not null default false,
  requires_compliance_gate boolean not null default false
);

create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references profiles(id),
  action text not null,
  resource_type text not null,
  resource_id text not null,
  organization_id uuid references organizations(id),
  detail text not null,
  created_at timestamptz not null default now()
);

-- Row Level Security (Strict Tenant Isolation & Care Data Privacy)
alter table care_routines enable row level security;
drop policy if exists "care_routines_owner_only" on care_routines;
create policy "care_routines_owner_only" on care_routines
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

alter table loyalty_accounts enable row level security;
drop policy if exists "loyalty_owner_read" on loyalty_accounts;
create policy "loyalty_owner_read" on loyalty_accounts
  for select using (auth.uid() = user_id);

alter table appointments enable row level security;
drop policy if exists "appointments_owner_or_org_member" on appointments;
create policy "appointments_owner_or_org_member" on appointments
  for select using (
    auth.uid() = user_id or exists (
      select 1 from user_role_assignments ura
      where ura.user_id = auth.uid() and ura.organization_id = appointments.organization_id
    )
  );
