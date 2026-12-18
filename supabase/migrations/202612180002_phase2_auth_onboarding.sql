-- =============================================================================
-- SAANJH Matrimony — Phase 2: Auth, OTP, Onboarding & Core RLS Policies
-- Migration: 202612180002_phase2_auth_onboarding.sql
-- Target: PostgreSQL / Supabase
--
-- SECURITY GUARANTEES:
-- 1. OTP codes are NEVER stored in plaintext (HMAC-SHA256 hash only).
-- 2. otp_challenges has RLS enabled with NO client policies (server/service_role only).
-- 3. Clients cannot self-modify account_status, email_verified, phone_verified,
--    or user_roles via authenticated SQL access.
-- 4. Family manager delegations require explicit adult profile owner approval
--    and default can_approve_contact_sharing = FALSE.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. HASHED OTP CHALLENGES (SERVER-ONLY TABLE)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.otp_challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.user_accounts(user_id) ON DELETE CASCADE,
  channel TEXT NOT NULL CHECK (channel IN ('email', 'phone')),
  target_normalized TEXT NOT NULL,
  purpose TEXT NOT NULL
    CHECK (purpose IN ('verify_email', 'verify_phone', 'password_recovery')),
  code_hmac TEXT NOT NULL,
  attempts SMALLINT NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  max_attempts SMALLINT NOT NULL DEFAULT 5 CHECK (max_attempts > 0),
  resend_available_at TIMESTAMPTZ NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  consumed_at TIMESTAMPTZ,
  invalidated_at TIMESTAMPTZ,
  request_ip_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_otp_challenges_lookup
  ON public.otp_challenges (channel, target_normalized, purpose, created_at DESC);

ALTER TABLE public.otp_challenges ENABLE ROW LEVEL SECURITY;
-- Intentionally ZERO policies for anon/authenticated: server-only via service_role.

-- -----------------------------------------------------------------------------
-- 2. ONBOARDING DRAFTS (SAVE & RESUME FOR INDIVIDUAL / FAMILY FLOWS)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.onboarding_drafts (
  user_id UUID PRIMARY KEY REFERENCES public.user_accounts(user_id) ON DELETE CASCADE,
  onboarding_mode TEXT NOT NULL DEFAULT 'individual'
    CHECK (onboarding_mode IN ('individual', 'family_manager')),
  current_step SMALLINT NOT NULL DEFAULT 1 CHECK (current_step BETWEEN 1 AND 4),
  draft_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  adult_eligibility_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  privacy_defaults_acknowledged BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_onboarding_drafts_updated
  BEFORE UPDATE ON public.onboarding_drafts
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.onboarding_drafts ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 3. HELPER FUNCTION: CHECK ACTIVE STAFF ROLE (SECURITY DEFINER)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.has_active_role(p_user_id UUID, p_role TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = p_user_id
      AND ur.role_code = p_role
      AND ur.revoked_at IS NULL
  );
$$;

REVOKE ALL ON FUNCTION public.has_active_role(UUID, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_active_role(UUID, TEXT) TO authenticated;

-- -----------------------------------------------------------------------------
-- 4. PHASE 2 ROW LEVEL SECURITY POLICIES (DEFAULT DENY)
-- -----------------------------------------------------------------------------

-- user_accounts: user can read ONLY their own account row.
-- Status & verification flags are mutated strictly by verified server APIs.
DROP POLICY IF EXISTS user_accounts_select_own ON public.user_accounts;
CREATE POLICY user_accounts_select_own
  ON public.user_accounts
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- user_roles: user can inspect ONLY their own active roles; never self-grant.
DROP POLICY IF EXISTS user_roles_select_own ON public.user_roles;
CREATE POLICY user_roles_select_own
  ON public.user_roles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- onboarding_drafts: strictly scoped to owner user_id
DROP POLICY IF EXISTS onboarding_drafts_select_own ON public.onboarding_drafts;
CREATE POLICY onboarding_drafts_select_own
  ON public.onboarding_drafts
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS onboarding_drafts_insert_own ON public.onboarding_drafts;
CREATE POLICY onboarding_drafts_insert_own
  ON public.onboarding_drafts
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS onboarding_drafts_update_own ON public.onboarding_drafts;
CREATE POLICY onboarding_drafts_update_own
  ON public.onboarding_drafts
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- consent_records: actor can view their own immutable consent ledger;
-- inserts happen server-side (or actor-only append with no UPDATE/DELETE).
DROP POLICY IF EXISTS consent_records_select_own ON public.consent_records;
CREATE POLICY consent_records_select_own
  ON public.consent_records
  FOR SELECT
  TO authenticated
  USING (auth.uid() = actor_user_id);

-- family_delegations: visible only to the adult profile owner or the named manager.
DROP POLICY IF EXISTS family_delegations_select_parties ON public.family_delegations;
CREATE POLICY family_delegations_select_parties
  ON public.family_delegations
  FOR SELECT
  TO authenticated
  USING (
    manager_user_id = auth.uid()
    OR EXISTS (
      SELECT 1
      FROM public.profiles p
      WHERE p.id = family_delegations.profile_id
        AND p.owner_user_id = auth.uid()
    )
  );

-- Explicit column-level protection: prevent authenticated clients from directly
-- updating account status or verification flags on user_accounts.
REVOKE UPDATE ON public.user_accounts FROM authenticated;
GRANT SELECT ON public.user_accounts TO authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.user_roles FROM authenticated;
REVOKE UPDATE, DELETE ON public.consent_records FROM authenticated;
