-- VIVORA SMP 05 Incremental Migration: GEO Spatial (PostGIS), Media Universe, Community & Events,
-- Private Skin Journal, Async Dataset Batches, and AI Usage Controls.
-- Forward-compatible with 001, 002, and 003 migrations.

CREATE EXTENSION IF NOT EXISTS postgis;

-- 1. Geographic Intelligence Columns & Spatial Indexes
ALTER TABLE IF EXISTS branches
  ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS location_accuracy_m INTEGER DEFAULT 50,
  ADD COLUMN IF NOT EXISTS ward TEXT,
  ADD COLUMN IF NOT EXISTS district TEXT,
  ADD COLUMN IF NOT EXISTS province_code TEXT,
  ADD COLUMN IF NOT EXISTS admin_geo_version TEXT DEFAULT 'VN-2026-V1',
  ADD COLUMN IF NOT EXISTS geo_point GEOGRAPHY(POINT, 4326);

CREATE INDEX IF NOT EXISTS idx_branches_geo_point ON branches USING GIST (geo_point);
CREATE INDEX IF NOT EXISTS idx_branches_city_province ON branches (city, province_code);

-- 2. Media Asset Management Universe (Target up to 3,200 curated assets)
CREATE TABLE IF NOT EXISTS media_assets (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL CHECK (category IN (
    'banner', 'category', 'business', 'service', 'product',
    'professional', 'education', 'editorial', 'community'
  )),
  source TEXT NOT NULL,
  license TEXT NOT NULL,
  url TEXT NOT NULL,
  thumbnail_url TEXT,
  width INTEGER,
  height INTEGER,
  mime_type TEXT NOT NULL DEFAULT 'image/jpeg',
  alt_text JSONB NOT NULL DEFAULT '{}'::jsonb,
  attribution TEXT,
  moderation_status TEXT NOT NULL DEFAULT 'approved' CHECK (moderation_status IN ('pending', 'approved', 'rejected', 'flagged')),
  is_synthetic BOOLEAN NOT NULL DEFAULT FALSE,
  sha256_hash TEXT UNIQUE,
  broken_check_status TEXT NOT NULL DEFAULT 'ok' CHECK (broken_check_status IN ('ok', 'broken', 'unchecked')),
  organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_media_assets_category ON media_assets (category, moderation_status);
CREATE INDEX IF NOT EXISTS idx_media_assets_hash ON media_assets (sha256_hash);

-- 3. Community, Workshops & Wellness Events
CREATE TABLE IF NOT EXISTS community_events (
  id TEXT PRIMARY KEY,
  organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('workshop', 'seminar', 'challenge', 'wellness_activity', 'volunteer')),
  title JSONB NOT NULL,
  summary JSONB NOT NULL DEFAULT '{}'::jsonb,
  city TEXT NOT NULL,
  address TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  geo_point GEOGRAPHY(POINT, 4326),
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  capacity INTEGER NOT NULL DEFAULT 30,
  registered_count INTEGER NOT NULL DEFAULT 0,
  moderation_status TEXT NOT NULL DEFAULT 'approved',
  is_demo_synthetic BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_community_events_city_start ON community_events (city, starts_at);
CREATE INDEX IF NOT EXISTS idx_community_events_geo ON community_events USING GIST (geo_point);

CREATE TABLE IF NOT EXISTS event_registrations (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL REFERENCES community_events(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'registered' CHECK (status IN ('registered', 'attended', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (event_id, user_id)
);

-- 4. Private Skincare Journal (VIVORA Mirror Foundation — Strictly Private by Default)
CREATE TABLE IF NOT EXISTS skin_journal_entries (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  entry_date DATE NOT NULL,
  hydration_note TEXT,
  routine_summary TEXT,
  consent_on_device_only BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_skin_journal_user ON skin_journal_entries (user_id, entry_date DESC);

-- 5. Async Synthetic Dataset Batch Logs (Build Mode Only)
CREATE TABLE IF NOT EXISTS dataset_batches (
  batch_id TEXT PRIMARY KEY,
  dataset_id TEXT NOT NULL,
  env_profile TEXT NOT NULL CHECK (env_profile IN ('build', 'demo')),
  preset TEXT NOT NULL CHECK (preset IN ('small', 'standard', 'large', 'presentation_demo', 'ultra')),
  seed_number BIGINT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('queued', 'running', 'completed', 'cancelled', 'failed')),
  progress_pct INTEGER NOT NULL DEFAULT 0,
  counts JSONB NOT NULL DEFAULT '{}'::jsonb,
  reconciliation JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. AI Usage & Cost Governance Logs (Zero PHI)
CREATE TABLE IF NOT EXISTS ai_usage_logs (
  id TEXT PRIMARY KEY,
  actor_user_id TEXT,
  module TEXT NOT NULL,
  provider TEXT NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('ai_gemini', 'guided_non_ai', 'error_fallback')),
  tokens_estimated INTEGER NOT NULL DEFAULT 0,
  latency_ms INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Row-Level Security Policies
ALTER TABLE media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE skin_journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE dataset_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_usage_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS media_assets_public_read ON media_assets;
CREATE POLICY media_assets_public_read ON media_assets
  FOR SELECT USING (moderation_status = 'approved');

DROP POLICY IF EXISTS community_events_public_read ON community_events;
CREATE POLICY community_events_public_read ON community_events
  FOR SELECT USING (moderation_status = 'approved');

DROP POLICY IF EXISTS event_registrations_owner ON event_registrations;
CREATE POLICY event_registrations_owner ON event_registrations
  FOR ALL USING (auth.uid()::text = user_id) WITH CHECK (auth.uid()::text = user_id);

DROP POLICY IF EXISTS skin_journal_private_owner ON skin_journal_entries;
CREATE POLICY skin_journal_private_owner ON skin_journal_entries
  FOR ALL USING (auth.uid()::text = user_id) WITH CHECK (auth.uid()::text = user_id);
