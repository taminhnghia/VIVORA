-- VIVORA SMP 04 Forward-Compatible Migration
-- Three-environment profiles, Feature Control Engine, Commercial Policies & Synthetic Data Logs

CREATE TABLE IF NOT EXISTS environment_profiles (
  id TEXT PRIMARY KEY CHECK (id IN ('build', 'demo', 'official')),
  label TEXT NOT NULL,
  override_commercial_entitlements BOOLEAN NOT NULL DEFAULT false,
  disable_subscription_walls BOOLEAN NOT NULL DEFAULT false,
  allow_test_persona_switch BOOLEAN NOT NULL DEFAULT false,
  allow_test_data_generator BOOLEAN NOT NULL DEFAULT false,
  payment_mode TEXT NOT NULL DEFAULT 'disabled_pending_verification',
  outbound_notification_mode TEXT NOT NULL DEFAULT 'disabled',
  search_engine_indexing BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS feature_control_policies (
  id TEXT PRIMARY KEY,
  feature_key TEXT UNIQUE NOT NULL,
  module_name TEXT NOT NULL,
  implementation_status TEXT NOT NULL CHECK (
    implementation_status IN (
      'fully_functional',
      'partially_functional',
      'sandbox_only',
      'configuration_required',
      'compliance_gated',
      'not_implemented'
    )
  ),
  commercial_entitlement TEXT NOT NULL CHECK (
    commercial_entitlement IN ('free', 'paid_plan', 'enterprise', 'pass_addon')
  ),
  subscription_restricted BOOLEAN NOT NULL DEFAULT false,
  requires_permission TEXT,
  allowed_modes TEXT[] NOT NULL DEFAULT ARRAY['build', 'demo', 'official'],
  integration_ready BOOLEAN NOT NULL DEFAULT false,
  compliance_gated BOOLEAN NOT NULL DEFAULT false,
  notes TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS commercial_plans (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  display_name JSONB NOT NULL,
  monthly_price_vnd BIGINT NOT NULL DEFAULT 0 CHECK (monthly_price_vnd >= 0),
  usage_quotas JSONB NOT NULL DEFAULT '{}'::jsonb,
  entitlement_keys TEXT[] NOT NULL DEFAULT '{}',
  active_in_official BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS dataset_generation_logs (
  id TEXT PRIMARY KEY,
  dataset_id TEXT NOT NULL,
  env TEXT NOT NULL CHECK (env IN ('build', 'demo')),
  preset TEXT NOT NULL CHECK (preset IN ('small', 'standard', 'large')),
  seed_number INTEGER NOT NULL,
  counts JSONB NOT NULL,
  reconciliation JSONB NOT NULL,
  actor_user_id TEXT,
  duration_ms INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS synthetic_reviews (
  id TEXT PRIMARY KEY,
  dataset_id TEXT NOT NULL,
  env TEXT NOT NULL CHECK (env IN ('build', 'demo')),
  organization_id TEXT NOT NULL,
  service_id TEXT NOT NULL,
  customer_id TEXT NOT NULL,
  rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  is_demo_synthetic BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_syn_reviews_org ON synthetic_reviews (organization_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_syn_reviews_dataset ON synthetic_reviews (dataset_id);
CREATE INDEX IF NOT EXISTS idx_gen_logs_env ON dataset_generation_logs (env, created_at DESC);

ALTER TABLE feature_control_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE commercial_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE dataset_generation_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE synthetic_reviews ENABLE ROW LEVEL SECURITY;

-- Note: Service role executes privileged migrations and Official zero-transaction bootstrap.
-- Public read policy intentionally excludes Official admin logs and private tenant tables.
DROP POLICY IF EXISTS "read_commercial_plans_public" ON commercial_plans;
CREATE POLICY "read_commercial_plans_public"
  ON commercial_plans FOR SELECT
  USING (active_in_official = true);
