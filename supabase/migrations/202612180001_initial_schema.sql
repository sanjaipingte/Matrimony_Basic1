-- =============================================================================
-- SAANJH Matrimony — Initial Database Schema (Phase 0 Starter Migration)
-- Migration: 202612180001_initial_schema.sql
-- Target: PostgreSQL / Supabase
--
-- IMPORTANT SECURITY NOTICE:
-- 1. This migration establishes tables, constraints, and indexes ONLY.
-- 2. RLS is ENABLED (default-deny) on all tables at the bottom of this file.
-- 3. Explicit role-based RLS policies (0002), private storage policies (0003),
--    and automated authorization tests MUST be implemented and pass before any
--    real member data is loaded.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Helper trigger function to maintain updated_at timestamps consistently
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Helper trigger function to enforce adult eligibility (18+ years) on profiles
CREATE OR REPLACE FUNCTION public.enforce_adult_profile_dob()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.date_of_birth > (CURRENT_DATE - INTERVAL '18 years')::date THEN
    RAISE EXCEPTION 'SAANJH profiles are restricted to eligible adults (18+ years).';
  END IF;
  RETURN NEW;
END;
$$;

-- =============================================================================
-- 1. ACCOUNTS & STAFF ROLES
-- =============================================================================

CREATE TABLE public.user_accounts (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  phone_verified BOOLEAN NOT NULL DEFAULT FALSE,
  account_status TEXT NOT NULL DEFAULT 'pending_verification'
    CHECK (account_status IN ('pending_verification', 'active', 'suspended', 'closed')),
  preferred_language TEXT NOT NULL DEFAULT 'en',
  terms_version TEXT,
  privacy_version TEXT,
  accepted_terms_at TIMESTAMPTZ,
  accepted_privacy_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.user_accounts(user_id) ON DELETE CASCADE,
  role_code TEXT NOT NULL
    CHECK (role_code IN ('member', 'family_manager', 'support_agent', 'matchmaker', 'moderator', 'super_admin')),
  granted_by UUID REFERENCES public.user_accounts(user_id) ON DELETE SET NULL,
  granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  revoked_at TIMESTAMPTZ,
  UNIQUE (user_id, role_code)
);

-- =============================================================================
-- 2. PROFILES (SEARCHABLE / LIMITED) & PRIVATE DATA SEPARATION
-- =============================================================================

CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id UUID NOT NULL UNIQUE REFERENCES public.user_accounts(user_id) ON DELETE CASCADE,
  profile_code TEXT UNIQUE,
  display_name TEXT NOT NULL,
  profile_created_by TEXT NOT NULL DEFAULT 'self'
    CHECK (profile_created_by IN ('self', 'father', 'mother', 'brother', 'sister', 'relative')),
  gender TEXT,
  seeking TEXT,
  date_of_birth DATE NOT NULL,
  marital_status TEXT NOT NULL
    CHECK (marital_status IN ('never_married', 'divorced', 'widowed', 'separated', 'prefer_not_to_say')),
  city TEXT,
  state TEXT,
  country TEXT NOT NULL DEFAULT 'India',
  mother_tongue TEXT,
  religion TEXT,
  community TEXT,
  sub_community TEXT,
  education_level TEXT,
  profession_category TEXT,
  height_cm SMALLINT CHECK (height_cm IS NULL OR height_cm BETWEEN 100 AND 250),
  profile_summary TEXT,
  profile_status TEXT NOT NULL DEFAULT 'draft'
    CHECK (profile_status IN ('draft', 'pending_review', 'published', 'paused', 'hidden', 'suspended', 'deletion_requested', 'deleted')),
  discoverable BOOLEAN NOT NULL DEFAULT FALSE,
  profile_completion SMALLINT NOT NULL DEFAULT 0 CHECK (profile_completion BETWEEN 0 AND 100),
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_profiles_adult_dob
  BEFORE INSERT OR UPDATE OF date_of_birth ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_adult_profile_dob();

-- Restricted personal & contact fields: NEVER exposed via public discovery views
CREATE TABLE public.profile_private (
  profile_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  legal_name TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  exact_date_of_birth DATE,
  exact_address TEXT,
  family_details_private JSONB NOT NULL DEFAULT '{}'::jsonb,
  income_private TEXT,
  private_admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.profile_preferences (
  profile_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  age_min SMALLINT CHECK (age_min IS NULL OR age_min >= 18),
  age_max SMALLINT CHECK (age_max IS NULL OR age_max >= 18),
  preferred_countries TEXT[] NOT NULL DEFAULT ARRAY['India'],
  preferred_states TEXT[] NOT NULL DEFAULT '{}',
  preferred_cities TEXT[] NOT NULL DEFAULT '{}',
  marital_statuses TEXT[] NOT NULL DEFAULT '{}',
  education_preferences TEXT[] NOT NULL DEFAULT '{}',
  profession_preferences TEXT[] NOT NULL DEFAULT '{}',
  religion_preferences TEXT[] NOT NULL DEFAULT '{}',
  community_preferences TEXT[] NOT NULL DEFAULT '{}',
  height_min_cm SMALLINT CHECK (height_min_cm IS NULL OR height_min_cm BETWEEN 100 AND 250),
  height_max_cm SMALLINT CHECK (height_max_cm IS NULL OR height_max_cm BETWEEN 100 AND 250),
  relocation_open BOOLEAN NOT NULL DEFAULT FALSE,
  children_preference TEXT,
  other_preferences TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (age_min IS NULL OR age_max IS NULL OR age_min <= age_max),
  CHECK (height_min_cm IS NULL OR height_max_cm IS NULL OR height_min_cm <= height_max_cm)
);

CREATE TABLE public.profile_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL UNIQUE,
  blurred_storage_path TEXT,
  display_order SMALLINT NOT NULL DEFAULT 0,
  photo_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (photo_status IN ('pending', 'approved', 'rejected', 'removed')),
  visibility TEXT NOT NULL DEFAULT 'blurred'
    CHECK (visibility IN ('hidden', 'blurred', 'after_mutual_interest', 'by_owner_approval')),
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- 3. FAMILY DELEGATION & CONSENT LEDGER
-- =============================================================================

CREATE TABLE public.family_delegations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  manager_user_id UUID NOT NULL REFERENCES public.user_accounts(user_id) ON DELETE CASCADE,
  relationship TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'invited'
    CHECK (status IN ('invited', 'pending_owner_approval', 'active', 'revoked', 'expired', 'declined')),
  can_edit_basic_profile BOOLEAN NOT NULL DEFAULT TRUE,
  can_manage_preferences BOOLEAN NOT NULL DEFAULT TRUE,
  can_upload_photos BOOLEAN NOT NULL DEFAULT FALSE,
  can_send_interests BOOLEAN NOT NULL DEFAULT FALSE,
  can_approve_contact_sharing BOOLEAN NOT NULL DEFAULT FALSE,
  invited_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  owner_approved_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  UNIQUE (profile_id, manager_user_id)
);

CREATE TABLE public.consent_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID NOT NULL REFERENCES public.user_accounts(user_id),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  purpose TEXT NOT NULL,
  consent_version TEXT NOT NULL,
  decision TEXT NOT NULL CHECK (decision IN ('granted', 'withdrawn', 'denied')),
  scope JSONB NOT NULL DEFAULT '{}'::jsonb,
  evidence_metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- 4. DISCOVERY, INTERESTS, MUTUAL CONTACT SHARING & SAFETY
-- =============================================================================

CREATE TABLE public.shortlists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  shortlisted_profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (owner_profile_id <> shortlisted_profile_id),
  UNIQUE (owner_profile_id, shortlisted_profile_id)
);

CREATE TABLE public.interests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  recipient_profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'accepted', 'declined', 'withdrawn', 'expired')),
  message TEXT,
  expires_at TIMESTAMPTZ,
  responded_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (sender_profile_id <> recipient_profile_id),
  UNIQUE (sender_profile_id, recipient_profile_id)
);

CREATE TABLE public.contact_share_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  recipient_profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  requested_fields TEXT[] NOT NULL CHECK (cardinality(requested_fields) > 0),
  approved_fields TEXT[] NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'partially_approved', 'declined', 'revoked', 'expired')),
  requester_consented_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  recipient_decided_by UUID REFERENCES public.user_accounts(user_id),
  consent_version TEXT NOT NULL,
  expires_at TIMESTAMPTZ,
  decided_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (requester_profile_id <> recipient_profile_id),
  CHECK (approved_fields <@ requested_fields)
);

CREATE TABLE public.blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  blocker_profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  blocked_profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reason_category TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (blocker_profile_id <> blocked_profile_id),
  UNIQUE (blocker_profile_id, blocked_profile_id)
);

CREATE TABLE public.reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reported_profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  category TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'investigating', 'resolved', 'dismissed')),
  assigned_admin_user_id UUID REFERENCES public.user_accounts(user_id),
  resolution_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

-- =============================================================================
-- 5. COMMERCE, CONFIGURABLE PLANS & WEBHOOK IDEMPOTENCY
-- =============================================================================

CREATE TABLE public.plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_code TEXT NOT NULL UNIQUE,
  plan_name TEXT NOT NULL,
  description TEXT,
  price_paise BIGINT NOT NULL DEFAULT 0 CHECK (price_paise >= 0),
  currency CHAR(3) NOT NULL DEFAULT 'INR',
  duration_days INTEGER CHECK (duration_days IS NULL OR duration_days > 0),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  display_order SMALLINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.plan_features (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL REFERENCES public.plans(id) ON DELETE CASCADE,
  feature_code TEXT NOT NULL,
  feature_limit INTEGER,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  feature_config JSONB NOT NULL DEFAULT '{}'::jsonb,
  UNIQUE (plan_id, feature_code)
);

CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.user_accounts(user_id),
  plan_id UUID REFERENCES public.plans(id),
  order_type TEXT NOT NULL CHECK (order_type IN ('subscription', 'assisted_matchmaking')),
  amount_paise BIGINT NOT NULL CHECK (amount_paise >= 0),
  tax_paise BIGINT NOT NULL DEFAULT 0 CHECK (tax_paise >= 0),
  currency CHAR(3) NOT NULL DEFAULT 'INR',
  status TEXT NOT NULL DEFAULT 'created'
    CHECK (status IN ('created', 'pending', 'paid', 'failed', 'cancelled', 'refunded', 'partially_refunded', 'disputed')),
  gateway_order_id TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id),
  gateway_name TEXT NOT NULL,
  gateway_payment_id TEXT UNIQUE,
  gateway_signature_verified BOOLEAN NOT NULL DEFAULT FALSE,
  amount_paise BIGINT NOT NULL CHECK (amount_paise >= 0),
  currency CHAR(3) NOT NULL DEFAULT 'INR',
  status TEXT NOT NULL DEFAULT 'created'
    CHECK (status IN ('created', 'pending', 'authorized', 'captured', 'failed', 'refunded', 'partially_refunded', 'disputed')),
  failure_code TEXT,
  failure_description TEXT,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.user_accounts(user_id),
  plan_id UUID NOT NULL REFERENCES public.plans(id),
  order_id UUID REFERENCES public.orders(id),
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'active', 'expired', 'cancelled', 'refunded', 'payment_failed', 'disputed')),
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  entitlements_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  auto_renew BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.webhook_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider TEXT NOT NULL,
  provider_event_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  processing_status TEXT NOT NULL DEFAULT 'received'
    CHECK (processing_status IN ('received', 'processing', 'processed', 'failed')),
  received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  processed_at TIMESTAMPTZ,
  error_summary TEXT,
  UNIQUE (provider, provider_event_id)
);

-- =============================================================================
-- 6. ASSISTED MATCHMAKING, RECOMMENDATIONS & OPERATIONS
-- =============================================================================

CREATE TABLE public.matchmaker_cases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_profile_id UUID NOT NULL REFERENCES public.profiles(id),
  assigned_matchmaker_user_id UUID REFERENCES public.user_accounts(user_id),
  order_id UUID REFERENCES public.orders(id),
  service_scope TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new'
    CHECK (status IN ('new', 'assigned', 'in_progress', 'waiting_for_customer', 'completed', 'cancelled')),
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.matchmaker_case_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES public.matchmaker_cases(id) ON DELETE CASCADE,
  author_user_id UUID NOT NULL REFERENCES public.user_accounts(user_id),
  note TEXT NOT NULL,
  visibility TEXT NOT NULL DEFAULT 'internal'
    CHECK (visibility IN ('internal', 'customer_visible')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  suggested_profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  score NUMERIC(5, 2),
  explanation JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'suggested'
    CHECK (status IN ('suggested', 'viewed', 'shortlisted', 'dismissed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (source_profile_id <> suggested_profile_id),
  UNIQUE (source_profile_id, suggested_profile_id)
);

CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.user_accounts(user_id) ON DELETE CASCADE,
  notification_type TEXT NOT NULL,
  channel TEXT NOT NULL CHECK (channel IN ('in_app', 'email', 'sms', 'whatsapp', 'push')),
  safe_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'queued'
    CHECK (status IN ('queued', 'sent', 'delivered', 'failed', 'read')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  sent_at TIMESTAMPTZ,
  read_at TIMESTAMPTZ
);

CREATE TABLE public.support_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.user_accounts(user_id) ON DELETE SET NULL,
  category TEXT NOT NULL,
  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'normal'
    CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  status TEXT NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'assigned', 'waiting', 'resolved', 'closed')),
  assigned_agent_user_id UUID REFERENCES public.user_accounts(user_id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID REFERENCES public.user_accounts(user_id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  target_type TEXT,
  target_id UUID,
  reason TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.cms_pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  updated_by UUID REFERENCES public.user_accounts(user_id),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  display_name TEXT NOT NULL,
  story TEXT NOT NULL,
  image_storage_path TEXT,
  publication_consent_record_id UUID REFERENCES public.consent_records(id),
  is_approved BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.account_deletion_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.user_accounts(user_id),
  reason TEXT,
  status TEXT NOT NULL DEFAULT 'requested'
    CHECK (status IN ('requested', 'under_review', 'scheduled', 'completed', 'rejected')),
  requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  resolution_note TEXT
);

-- =============================================================================
-- 7. UPDATED_AT TRIGGERS
-- =============================================================================

CREATE TRIGGER trg_user_accounts_updated BEFORE UPDATE ON public.user_accounts FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_profile_private_updated BEFORE UPDATE ON public.profile_private FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_profile_preferences_updated BEFORE UPDATE ON public.profile_preferences FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_interests_updated BEFORE UPDATE ON public.interests FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_plans_updated BEFORE UPDATE ON public.plans FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_orders_updated BEFORE UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_matchmaker_cases_updated BEFORE UPDATE ON public.matchmaker_cases FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_support_tickets_updated BEFORE UPDATE ON public.support_tickets FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_cms_pages_updated BEFORE UPDATE ON public.cms_pages FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =============================================================================
-- 8. INDEXES
-- =============================================================================

CREATE INDEX idx_user_roles_user ON public.user_roles(user_id, role_code) WHERE revoked_at IS NULL;
CREATE INDEX idx_profiles_discovery ON public.profiles(profile_status, discoverable);
CREATE INDEX idx_profiles_location ON public.profiles(country, state, city);
CREATE INDEX idx_profiles_marital ON public.profiles(marital_status);
CREATE INDEX idx_shortlists_owner ON public.shortlists(owner_profile_id, created_at DESC);
CREATE INDEX idx_interests_recipient ON public.interests(recipient_profile_id, status, created_at DESC);
CREATE INDEX idx_interests_sender ON public.interests(sender_profile_id, status, created_at DESC);
CREATE INDEX idx_contact_requests_recipient ON public.contact_share_requests(recipient_profile_id, status, created_at DESC);
CREATE INDEX idx_photos_profile ON public.profile_photos(profile_id, photo_status);
CREATE INDEX idx_subscriptions_user ON public.subscriptions(user_id, status, ends_at);
CREATE INDEX idx_orders_user ON public.orders(user_id, created_at DESC);
CREATE INDEX idx_reports_status ON public.reports(status, created_at DESC);
CREATE INDEX idx_matchmaker_assignee ON public.matchmaker_cases(assigned_matchmaker_user_id, status);
CREATE INDEX idx_notifications_user ON public.notifications(user_id, status, created_at DESC);
CREATE INDEX idx_audit_actor ON public.audit_logs(actor_user_id, created_at DESC);

-- =============================================================================
-- 9. ENABLE ROW LEVEL SECURITY (DEFAULT DENY ON EVERY TABLE)
-- Explicit least-privilege policies will be added in migration 0002.
-- =============================================================================

ALTER TABLE public.user_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_private ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.family_delegations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consent_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shortlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_share_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plan_features ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.webhook_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matchmaker_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matchmaker_case_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cms_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.account_deletion_requests ENABLE ROW LEVEL SECURITY;
