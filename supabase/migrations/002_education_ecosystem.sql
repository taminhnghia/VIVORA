-- VIVORA SMP 02 — Extension 37 Incremental Migration
-- Unified Education, Training, Certification & Career Ecosystem
-- Preserves all tables from 001_initial_schema.sql

CREATE TABLE IF NOT EXISTS education_organizations (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL,
  name TEXT NOT NULL,
  model TEXT NOT NULL CHECK (model IN ('vivora_operated', 'partner_academy', 'corporate_internal')),
  city TEXT NOT NULL,
  branches_count INTEGER NOT NULL DEFAULT 1 CHECK (branches_count >= 1),
  verification_status TEXT NOT NULL DEFAULT 'submitted'
    CHECK (verification_status IN ('unverified', 'submitted', 'under_review', 'verified', 'rejected', 'expired', 'suspended')),
  authorized_credential_types JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_demo_synthetic BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS courses (
  id TEXT PRIMARY KEY,
  academy_id TEXT NOT NULL REFERENCES education_organizations(id) ON DELETE RESTRICT,
  academy_key TEXT NOT NULL CHECK (academy_key IN ('beauty', 'wellness', 'fitness', 'nutrition', 'business', 'digital', 'leadership', 'professional')),
  code TEXT NOT NULL UNIQUE,
  title_i18n JSONB NOT NULL,
  delivery_mode TEXT NOT NULL CHECK (delivery_mode IN ('online', 'offline', 'hybrid')),
  level TEXT NOT NULL,
  duration_hours INTEGER NOT NULL CHECK (duration_hours > 0),
  practical_hours_required INTEGER NOT NULL DEFAULT 0 CHECK (practical_hours_required >= 0),
  tuition_vnd BIGINT NOT NULL CHECK (tuition_vnd >= 0),
  credential_type TEXT NOT NULL CHECK (credential_type IN ('course_completion', 'internal_competency', 'corporate_training', 'authorized_vocational', 'regulated_professional')),
  regulated BOOLEAN NOT NULL DEFAULT FALSE,
  is_demo_synthetic BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS course_enrollments (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE RESTRICT,
  user_id TEXT NOT NULL,
  organization_id TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('enrolled', 'in_progress', 'completed', 'withdrawn')),
  tuition_base_vnd BIGINT NOT NULL CHECK (tuition_base_vnd >= 0),
  discount_vnd BIGINT NOT NULL DEFAULT 0 CHECK (discount_vnd >= 0 AND discount_vnd <= tuition_base_vnd),
  tuition_final_vnd BIGINT NOT NULL CHECK (tuition_final_vnd = tuition_base_vnd - discount_vnd),
  payment_status TEXT NOT NULL CHECK (payment_status IN ('sandbox_paid', 'installment_pending', 'scholarship_covered', 'pending_provider')),
  practical_hours_logged INTEGER NOT NULL DEFAULT 0 CHECK (practical_hours_logged >= 0),
  quiz_score_pct INTEGER CHECK (quiz_score_pct IS NULL OR (quiz_score_pct >= 0 AND quiz_score_pct <= 100)),
  practical_passed BOOLEAN NOT NULL DEFAULT FALSE,
  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (course_id, user_id)
);

CREATE TABLE IF NOT EXISTS attendance_records (
  id TEXT PRIMARY KEY,
  enrollment_id TEXT NOT NULL REFERENCES course_enrollments(id) ON DELETE CASCADE,
  session_date DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('present', 'late', 'absent')),
  marked_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS practical_assessments (
  id TEXT PRIMARY KEY,
  enrollment_id TEXT NOT NULL REFERENCES course_enrollments(id) ON DELETE CASCADE,
  assessor_name TEXT NOT NULL,
  rubric_score INTEGER NOT NULL CHECK (rubric_score >= 0 AND rubric_score <= 100),
  passed BOOLEAN NOT NULL,
  feedback TEXT,
  assessed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Credentials require verified issuer + passed assessment; never issued solely for payment
CREATE TABLE IF NOT EXISTS credentials (
  id TEXT PRIMARY KEY,
  credential_code TEXT NOT NULL UNIQUE,
  qr_token TEXT NOT NULL UNIQUE,
  course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE RESTRICT,
  holder_user_id TEXT NOT NULL,
  academy_id TEXT NOT NULL REFERENCES education_organizations(id) ON DELETE RESTRICT,
  issuer_authorization_ref TEXT NOT NULL,
  credential_type TEXT NOT NULL CHECK (credential_type IN ('course_completion', 'internal_competency', 'corporate_training', 'authorized_vocational', 'regulated_professional')),
  issue_date DATE NOT NULL,
  expiry_date DATE,
  status TEXT NOT NULL CHECK (status IN ('active', 'expired', 'revoked')),
  revoked_reason TEXT,
  revoked_at TIMESTAMPTZ,
  is_demo_synthetic BOOLEAN NOT NULL DEFAULT FALSE,
  audit_history JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT no_regulated_demo_issuance CHECK (NOT (is_demo_synthetic AND credential_type = 'regulated_professional'))
);

CREATE TABLE IF NOT EXISTS skill_passports (
  user_id TEXT PRIMARY KEY,
  headline_i18n JSONB NOT NULL,
  employer_access_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  show_contact_to_employers BOOLEAN NOT NULL DEFAULT FALSE,
  show_practical_hours BOOLEAN NOT NULL DEFAULT TRUE,
  show_public_holder_name BOOLEAN NOT NULL DEFAULT FALSE,
  work_experience JSONB NOT NULL DEFAULT '[]'::jsonb,
  internships JSONB NOT NULL DEFAULT '[]'::jsonb,
  portfolio_items JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS career_listings (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL,
  company_name TEXT NOT NULL,
  title_i18n JSONB NOT NULL,
  listing_type TEXT NOT NULL CHECK (listing_type IN ('internship', 'full_time', 'part_time', 'apprenticeship')),
  city TEXT NOT NULL,
  compensation_label TEXT NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('vivora_careers', 'viecai_adapter')),
  verified_business BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS career_applications (
  id TEXT PRIMARY KEY,
  listing_id TEXT NOT NULL REFERENCES career_listings(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  passport_shared BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL CHECK (status IN ('submitted', 'shortlisted', 'withdrawn')),
  note TEXT,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (listing_id, user_id)
);

CREATE TABLE IF NOT EXISTS education_finance_entries (
  id TEXT PRIMARY KEY,
  academy_id TEXT NOT NULL REFERENCES education_organizations(id) ON DELETE RESTRICT,
  entry_type TEXT NOT NULL CHECK (entry_type IN ('tuition', 'installment', 'refund', 'instructor_payout', 'scholarship')),
  amount_vnd BIGINT NOT NULL CHECK (amount_vnd >= 0),
  reference_id TEXT NOT NULL,
  note TEXT,
  entry_date DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Baseline Row-Level Security (apply alongside Supabase auth claims)
ALTER TABLE course_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE skill_passports ENABLE ROW LEVEL SECURITY;
ALTER TABLE credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE career_applications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS enrollments_owner_read ON course_enrollments;
CREATE POLICY enrollments_owner_read ON course_enrollments
  FOR SELECT USING (auth.uid()::text = user_id);

DROP POLICY IF EXISTS passport_owner_all ON skill_passports;
CREATE POLICY passport_owner_all ON skill_passports
  FOR ALL USING (auth.uid()::text = user_id) WITH CHECK (auth.uid()::text = user_id);

DROP POLICY IF EXISTS applications_owner_read ON career_applications;
CREATE POLICY applications_owner_read ON career_applications
  FOR SELECT USING (auth.uid()::text = user_id);
