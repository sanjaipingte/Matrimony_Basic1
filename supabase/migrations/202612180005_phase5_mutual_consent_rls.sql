-- =============================================================================
-- SAANJH Matrimony — Phase 5: Mutual Contact-Sharing Consent,
-- Photo Reveal Authorization & Consent Ledger RLS
-- Migration: 202612180005_phase5_mutual_consent_rls.sql
-- Target: PostgreSQL / Supabase
--
-- SECURITY GUARANTEES:
-- 1. Accepting an interest NEVER exposes profile_private fields.
-- 2. Contact sharing requires mutual explicit approval for exact fields,
--    no active block in either direction, and unrevoked consent.
-- 3. Family manager CANNOT approve contact sharing unless adult owner
--    separately delegated can_approve_contact_sharing = TRUE.
-- 4. Revocation immediately blocks future platform retrieval of contact fields
--    and unblurred photos.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.photo_reveal_grants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  viewer_profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'revoked')),
  granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  revoked_at TIMESTAMPTZ,
  CHECK (owner_profile_id <> viewer_profile_id),
  UNIQUE (owner_profile_id, viewer_profile_id)
);

ALTER TABLE public.photo_reveal_grants ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.photo_reveal_grants FROM anon;

DROP POLICY IF EXISTS photo_reveal_select_parties ON public.photo_reveal_grants;
CREATE POLICY photo_reveal_select_parties
  ON public.photo_reveal_grants
  FOR SELECT
  TO authenticated
  USING (
    owner_profile_id = public.current_user_profile_id()
    OR viewer_profile_id = public.current_user_profile_id()
  );

DROP POLICY IF EXISTS photo_reveal_owner_manage ON public.photo_reveal_grants;
CREATE POLICY photo_reveal_owner_manage
  ON public.photo_reveal_grants
  FOR ALL
  TO authenticated
  USING (owner_profile_id = public.current_user_profile_id())
  WITH CHECK (
    owner_profile_id = public.current_user_profile_id()
    AND NOT public.is_blocked_between(owner_profile_id, viewer_profile_id)
  );

-- -----------------------------------------------------------------------------
-- CONTACT_SHARE_REQUESTS RLS
-- -----------------------------------------------------------------------------
REVOKE ALL ON public.contact_share_requests FROM anon;

DROP POLICY IF EXISTS contact_share_select_parties ON public.contact_share_requests;
CREATE POLICY contact_share_select_parties
  ON public.contact_share_requests
  FOR SELECT
  TO authenticated
  USING (
    requester_profile_id = public.current_user_profile_id()
    OR recipient_profile_id = public.current_user_profile_id()
    OR public.has_delegated_profile_permission(recipient_profile_id, 'approve_contact')
  );

-- Server-verified RPC to retrieve ONLY exact mutually approved private contact fields.
CREATE OR REPLACE FUNCTION public.get_mutually_approved_contact_fields(
  p_request_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_req public.contact_share_requests%ROWTYPE;
  v_priv public.profile_private%ROWTYPE;
  v_caller_profile_id UUID;
  v_result JSONB := '{}'::jsonb;
BEGIN
  v_caller_profile_id := public.current_user_profile_id();
  IF v_caller_profile_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO v_req
  FROM public.contact_share_requests
  WHERE id = p_request_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Contact share request not found';
  END IF;

  IF v_req.requester_profile_id <> v_caller_profile_id
     AND v_req.recipient_profile_id <> v_caller_profile_id THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  IF v_req.status NOT IN ('approved', 'partially_approved')
     OR v_req.revoked_at IS NOT NULL THEN
    RETURN '{}'::jsonb;
  END IF;

  IF public.is_blocked_between(v_req.requester_profile_id, v_req.recipient_profile_id) THEN
    RETURN '{}'::jsonb;
  END IF;

  SELECT * INTO v_priv
  FROM public.profile_private
  WHERE profile_id = v_req.recipient_profile_id;

  IF 'contact_phone' = ANY(v_req.approved_fields) THEN
    v_result := v_result || jsonb_build_object('contact_phone', v_priv.contact_phone);
  END IF;
  IF 'contact_email' = ANY(v_req.approved_fields) THEN
    v_result := v_result || jsonb_build_object('contact_email', v_priv.contact_email);
  END IF;
  IF 'exact_address' = ANY(v_req.approved_fields) THEN
    v_result := v_result || jsonb_build_object('exact_address', v_priv.exact_address);
  END IF;
  IF 'family_details_private' = ANY(v_req.approved_fields) THEN
    v_result := v_result || jsonb_build_object('family_details_private', v_priv.family_details_private);
  END IF;

  RETURN v_result;
END;
$$;

REVOKE ALL ON FUNCTION public.get_mutually_approved_contact_fields(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_mutually_approved_contact_fields(UUID) TO authenticated;
