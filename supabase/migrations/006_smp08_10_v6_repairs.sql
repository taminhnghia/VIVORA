-- VIVORA SMP 08+09+10 Incremental Migration (V6.0)
-- Smart Booking 4.0 resource exclusions & holds, PayOS audit & reconciliation,
-- transactional notification outbox, organization invitations, and persistent batch jobs.
-- Uses strictly PostgreSQL-compatible, repeatable DDL.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "btree_gist";

-- 1. Smart Booking 4.0: Room, Equipment & Timezone Allocation + Range Exclusions
ALTER TABLE IF EXISTS appointments
  ADD COLUMN IF NOT EXISTS room_id TEXT,
  ADD COLUMN IF NOT EXISTS equipment_id TEXT,
  ADD COLUMN IF NOT EXISTS timezone TEXT NOT NULL DEFAULT 'Asia/Ho_Chi_Minh';

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'no_room_double_booking') THEN
    ALTER TABLE appointments
      ADD CONSTRAINT no_room_double_booking
      EXCLUDE USING gist (
        room_id WITH =,
        tstzrange(starts_at, ends_at) WITH &&
      ) WHERE (room_id IS NOT NULL AND status NOT IN ('cancelled', 'refunded', 'no_show'));
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'no_equipment_double_booking') THEN
    ALTER TABLE appointments
      ADD CONSTRAINT no_equipment_double_booking
      EXCLUDE USING gist (
        equipment_id WITH =,
        tstzrange(starts_at, ends_at) WITH &&
      ) WHERE (equipment_id IS NOT NULL AND status NOT IN ('cancelled', 'refunded', 'no_show'));
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS booking_holds (
  id TEXT PRIMARY KEY,
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  professional_id UUID NOT NULL REFERENCES professional_profiles(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  room_id TEXT,
  equipment_id TEXT,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'held' CHECK (status IN ('held', 'converted', 'released', 'expired')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (ends_at > starts_at)
);

CREATE INDEX IF NOT EXISTS idx_booking_holds_prof_active
  ON booking_holds (professional_id, starts_at, ends_at)
  WHERE status = 'held';

-- 2. PayOS Payment Engine Extensions & Append-Only Audit Log
ALTER TABLE IF EXISTS payos_transactions
  ADD COLUMN IF NOT EXISTS expected_amount_vnd BIGINT CHECK (expected_amount_vnd IS NULL OR expected_amount_vnd >= 0),
  ADD COLUMN IF NOT EXISTS user_id TEXT,
  ADD COLUMN IF NOT EXISTS checkout_url TEXT,
  ADD COLUMN IF NOT EXISTS refund_reason TEXT,
  ADD COLUMN IF NOT EXISTS refunded_at TIMESTAMPTZ;

CREATE TABLE IF NOT EXISTS payment_audit_logs (
  id TEXT PRIMARY KEY,
  transaction_id TEXT REFERENCES payos_transactions(id) ON DELETE SET NULL,
  order_code BIGINT,
  event_type TEXT NOT NULL,
  from_status TEXT,
  to_status TEXT,
  amount_vnd BIGINT,
  actor_id TEXT,
  detail TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payment_audit_order_code
  ON payment_audit_logs (order_code, created_at DESC);

-- 3. Transactional Notification Outbox
CREATE TABLE IF NOT EXISTS notification_outbox (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  channel TEXT NOT NULL CHECK (channel IN ('in_app', 'email', 'sms', 'zalo')),
  template_key TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'sent', 'suppressed_demo', 'failed', 'dead_letter')),
  attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  next_retry_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notification_outbox_pending
  ON notification_outbox (status, next_retry_at)
  WHERE status IN ('queued', 'failed');

-- 4. Organization Invitations (Multi-tenant Onboarding)
CREATE TABLE IF NOT EXISTS organization_invitations (
  id TEXT PRIMARY KEY,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role_id TEXT NOT NULL REFERENCES roles(id),
  token_hash TEXT NOT NULL UNIQUE,
  invited_by TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'revoked', 'expired')),
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Persistent Data Universe Batch Jobs (Build/Demo Only)
CREATE TABLE IF NOT EXISTS data_universe_jobs (
  batch_id TEXT PRIMARY KEY,
  env_profile TEXT NOT NULL CHECK (env_profile IN ('build', 'demo')),
  preset TEXT NOT NULL CHECK (preset IN ('small', 'standard', 'large', 'presentation_demo', 'ultra')),
  seed_number BIGINT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('queued', 'running', 'completed', 'cancelled', 'failed')),
  checkpoint_step INTEGER NOT NULL DEFAULT 0,
  total_steps INTEGER NOT NULL DEFAULT 1,
  progress_pct INTEGER NOT NULL DEFAULT 0 CHECK (progress_pct BETWEEN 0 AND 100),
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Row-Level Security (strict default-deny on server-managed tables)
ALTER TABLE booking_holds ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_outbox ENABLE ROW LEVEL SECURITY;
ALTER TABLE organization_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE data_universe_jobs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS booking_holds_owner ON booking_holds;
CREATE POLICY booking_holds_owner ON booking_holds
  FOR ALL USING (auth.uid()::text = user_id) WITH CHECK (auth.uid()::text = user_id);
