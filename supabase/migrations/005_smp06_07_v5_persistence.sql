-- VIVORA SMP 06+07 Incremental Migration (V5.0)
-- Adds durable tables for Booking Waitlists, PayOS Webhooks/Transactions,
-- B2B Supply Network RFQs, Notifications Inbox, Saved Searches, and Release Gates.

-- 1. Booking Waitlist (Smart Booking 3.0)
CREATE TABLE IF NOT EXISTS booking_waitlist (
  id TEXT PRIMARY KEY,
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  branch_id TEXT,
  service_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  preferred_date DATE NOT NULL,
  preferred_window TEXT NOT NULL DEFAULT 'any',
  status TEXT NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'notified', 'converted', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_booking_waitlist_service_date ON booking_waitlist (service_id, preferred_date, status);

-- 2. PayOS Verified Transactions & Webhook Idempotency Log
CREATE TABLE IF NOT EXISTS payos_transactions (
  id TEXT PRIMARY KEY,
  idempotency_key TEXT NOT NULL UNIQUE,
  order_code BIGINT NOT NULL UNIQUE,
  order_id TEXT,
  amount_vnd BIGINT NOT NULL CHECK (amount_vnd >= 0),
  currency TEXT NOT NULL DEFAULT 'VND',
  status TEXT NOT NULL CHECK (status IN ('pending', 'paid', 'cancelled', 'refunded', 'failed')),
  signature_verified BOOLEAN NOT NULL DEFAULT FALSE,
  raw_event_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. B2B Supply Network RFQs
CREATE TABLE IF NOT EXISTS rfq_requests (
  id TEXT PRIMARY KEY,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  requester_user_id TEXT NOT NULL,
  item_name TEXT NOT NULL,
  qty INTEGER NOT NULL CHECK (qty > 0),
  target_unit_price_vnd BIGINT CHECK (target_unit_price_vnd >= 0),
  supplier_name TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'quoted', 'approved', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rfq_org_status ON rfq_requests (organization_id, status);

-- 4. Unified Notification Inbox
CREATE TABLE IF NOT EXISTS user_notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  channel TEXT NOT NULL CHECK (channel IN ('in_app', 'email', 'sms', 'zalo')),
  category TEXT NOT NULL CHECK (category IN ('booking', 'order', 'voucher', 'membership', 'course', 'business', 'system')),
  title JSONB NOT NULL,
  body JSONB NOT NULL,
  read_at TIMESTAMPTZ,
  delivery_status TEXT NOT NULL DEFAULT 'delivered' CHECK (delivery_status IN ('queued', 'delivered', 'suppressed_sandbox', 'failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_notifications_user ON user_notifications (user_id, created_at DESC);

-- 5. Saved Searches (Discover 360)
CREATE TABLE IF NOT EXISTS saved_searches (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  query TEXT NOT NULL,
  filters JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Database-level Time-Range Double-Booking Guard
-- Active appointment range overlap prevention is enforced by the btree_gist EXCLUDE constraint
-- `no_double_booking` on (professional_id, tstzrange(starts_at, ends_at)) in 001_initial_schema.sql.
-- Additional room/equipment range exclusion constraints are defined in 006_smp08_10_v6_repairs.sql.
CREATE INDEX IF NOT EXISTS idx_appointments_prof_starts
  ON appointments (professional_id, starts_at)
  WHERE status NOT IN ('cancelled', 'refunded', 'no_show');

-- 7. Row-Level Security (PostgreSQL-compatible repeatable policies)
ALTER TABLE booking_waitlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE payos_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE rfq_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_searches ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS booking_waitlist_owner ON booking_waitlist;
CREATE POLICY booking_waitlist_owner ON booking_waitlist
  FOR ALL USING (auth.uid()::text = user_id) WITH CHECK (auth.uid()::text = user_id);

DROP POLICY IF EXISTS rfq_org_member_read ON rfq_requests;
CREATE POLICY rfq_org_member_read ON rfq_requests
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_role_assignments ura
      WHERE ura.user_id = auth.uid() AND ura.organization_id = rfq_requests.organization_id
    )
  );

DROP POLICY IF EXISTS rfq_org_member_insert ON rfq_requests;
CREATE POLICY rfq_org_member_insert ON rfq_requests
  FOR INSERT WITH CHECK (
    auth.uid()::text = requester_user_id AND EXISTS (
      SELECT 1 FROM user_role_assignments ura
      WHERE ura.user_id = auth.uid() AND ura.organization_id = rfq_requests.organization_id
    )
  );

DROP POLICY IF EXISTS user_notifications_owner ON user_notifications;
CREATE POLICY user_notifications_owner ON user_notifications
  FOR ALL USING (auth.uid()::text = user_id) WITH CHECK (auth.uid()::text = user_id);

DROP POLICY IF EXISTS saved_searches_owner ON saved_searches;
CREATE POLICY saved_searches_owner ON saved_searches
  FOR ALL USING (auth.uid()::text = user_id) WITH CHECK (auth.uid()::text = user_id);
