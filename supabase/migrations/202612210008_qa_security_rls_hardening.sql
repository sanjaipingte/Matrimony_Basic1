-- =============================================================================
-- SAANJH Matrimony — QA Security & RLS Hardening Migration
-- Migration: 202612210008_qa_security_rls_hardening.sql
--
-- Fixes QA-16:
-- 1. Tightens public.discoverable_profiles_limited to enforce bi-directional
--    blocks and require the querying viewer's account to be active.
-- 2. Splits interests_update_parties into strict sender (withdraw only) and
--    recipient (accept/decline only) policies so a sender can never self-accept
--    an interest via direct authenticated SQL access.
-- =============================================================================

-- 1. Harden discoverable_profiles_limited view
CREATE OR REPLACE VIEW public.discoverable_profiles_limited
WITH (security_invoker = false) AS
SELECT
  p.id,
  p.profile_code,
  p.display_name,
  p.profile_created_by,
  p.gender,
  p.seeking,
  EXTRACT(YEAR FROM age(CURRENT_DATE, p.date_of_birth))::SMALLINT AS age_years,
  p.marital_status,
  p.city,
  p.state,
  p.country,
  p.mother_tongue,
  p.religion,
  p.community,
  p.education_level,
  p.profession_category,
  p.height_cm,
  p.profile_summary,
  p.profile_completion,
  p.published_at
FROM public.profiles p
INNER JOIN public.user_accounts ua
  ON ua.user_id = p.owner_user_id
WHERE p.profile_status = 'published'
  AND p.discoverable = TRUE
  AND ua.account_status = 'active'
  AND EXISTS (
    SELECT 1
    FROM public.user_accounts viewer_ua
    WHERE viewer_ua.user_id = auth.uid()
      AND viewer_ua.account_status = 'active'
  )
  AND NOT public.is_blocked_between(public.current_user_profile_id(), p.id);

-- 2. Split interests UPDATE policy by party role to prevent self-acceptance
DROP POLICY IF EXISTS interests_update_parties ON public.interests;

DROP POLICY IF EXISTS interests_sender_withdraw ON public.interests;
CREATE POLICY interests_sender_withdraw
  ON public.interests
  FOR UPDATE
  TO authenticated
  USING (
    sender_profile_id = public.current_user_profile_id()
    AND status = 'pending'
  )
  WITH CHECK (
    sender_profile_id = public.current_user_profile_id()
    AND status = 'withdrawn'
  );

DROP POLICY IF EXISTS interests_recipient_respond ON public.interests;
CREATE POLICY interests_recipient_respond
  ON public.interests
  FOR UPDATE
  TO authenticated
  USING (
    recipient_profile_id = public.current_user_profile_id()
    AND status = 'pending'
  )
  WITH CHECK (
    recipient_profile_id = public.current_user_profile_id()
    AND status IN ('accepted', 'declined')
  );
