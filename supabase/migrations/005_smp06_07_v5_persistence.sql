-- VIVORA SMP 06+07 Incremental Migration (V5.0)
-- Adds durable tables for Booking Waitlists, PayOS Webhooks/Transactions,
-- B2B Supply Network RFQs, Notifications Inbox, Saved Searches, and Release Gates.

-- 1. Booking Waitlist (Smart Booking 3.0)
CREATE TABLE IF NOT EXISTS booking_waitlist (
  id TEXT PRIMARY KEY,
  organization_id TEXT REFERENCES organizations(id) ON DELETE CASCADE,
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
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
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

-- 6. Database-level Double-Booking Exclusion Guard (Partial Unique Index)
CREATE UNIQUE INDEX IF NOT EXISTS uq_active_appointment_slot
  ON appointments (professional_id, date, time_slot)
  WHERE status IN ('confirmed', 'checked_in', 'in_progress');

-- 7. Row-Level Security
ALTER TABLE booking_waitlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE payos_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE rfq_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_searches ENABLE ROW LEVEL SECURITY;

CREATE POLICY IF NOT EXISTS booking_waitlist_owner ON booking_waitlist
  FOR ALL USING (auth.uid()::text = user_id);

CREATE POLICY IF NOT EXISTS user_notifications_owner ON user_notifications
  FOR ALL USING (auth.uid()::text = user_id);

CREATE POLICY IF NOT EXISTS saved_searches_owner ON saved_searches
  FOR ALL USING (auth.uid()::text = user_id);
