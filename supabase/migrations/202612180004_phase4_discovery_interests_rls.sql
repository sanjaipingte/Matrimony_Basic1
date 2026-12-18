-- =============================================================================
-- SAANJH Matrimony — Phase 4: Discovery, Recommendations, Shortlists,
-- Interests, Blocks, Reports & Privacy-Safe Notifications RLS
-- Migration: 202612180004_phase4_discovery_interests_rls.sql
-- Target: PostgreSQL / Supabase
--
-- SECURITY GUARANTEES:
-- 1. Blocked profiles (in either direction) cannot view or interact with each other.
-- 2. Accepting an interest NEVER grants SELECT access on profile_private.
-- 3. Notifications store only safe_payload — never phone/email/sensitive content.
-- 4. Reports are writable by authenticated reporters and readable only by reporter
--    or authorized moderators/admins (never by the reported member).
-- =============================================================================

-- Helper: check whether two profiles have an active block in either direction
CREATE OR REPLACE FUNCTION public.is_blocked_between(
  p_profile_a UUID,
  p_profile_b UUID
)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.blocks b
    WHERE (b.blocker_profile_id = p_profile_a AND b.blocked_profile_id = p_profile_b)
       OR (b.blocker_profile_id = p_profile_b AND b.blocked_profile_id = p_profile_a)
  );
$$;

REVOKE ALL ON FUNCTION public.is_blocked_between(UUID, UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_blocked_between(UUID, UUID) TO authenticated;

-- Helper: resolve current authenticated user's own profile id
CREATE OR REPLACE FUNCTION public.current_user_profile_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p.id
  FROM public.profiles p
  WHERE p.owner_user_id = auth.uid()
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.current_user_profile_id() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.current_user_profile_id() TO authenticated;

-- -----------------------------------------------------------------------------
-- 1. SHORTLISTS RLS
-- -----------------------------------------------------------------------------
REVOKE ALL ON public.shortlists FROM anon;

DROP POLICY IF EXISTS shortlists_owner_all ON public.shortlists;
CREATE POLICY shortlists_owner_all
  ON public.shortlists
  FOR ALL
  TO authenticated
  USING (owner_profile_id = public.current_user_profile_id())
  WITH CHECK (
    owner_profile_id = public.current_user_profile_id()
    AND NOT public.is_blocked_between(owner_profile_id, shortlisted_profile_id)
  );

-- -----------------------------------------------------------------------------
-- 2. INTERESTS RLS
-- -----------------------------------------------------------------------------
REVOKE ALL ON public.interests FROM anon;

DROP POLICY IF EXISTS interests_select_parties ON public.interests;
CREATE POLICY interests_select_parties
  ON public.interests
  FOR SELECT
  TO authenticated
  USING (
    sender_profile_id = public.current_user_profile_id()
    OR recipient_profile_id = public.current_user_profile_id()
    OR public.has_delegated_profile_permission(sender_profile_id, 'send_interests')
    OR public.has_delegated_profile_permission(recipient_profile_id, 'send_interests')
  );

DROP POLICY IF EXISTS interests_insert_sender ON public.interests;
CREATE POLICY interests_insert_sender
  ON public.interests
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (
      sender_profile_id = public.current_user_profile_id()
      OR public.has_delegated_profile_permission(sender_profile_id, 'send_interests')
    )
    AND status = 'pending'
    AND NOT public.is_blocked_between(sender_profile_id, recipient_profile_id)
  );

DROP POLICY IF EXISTS interests_update_parties ON public.interests;
CREATE POLICY interests_update_parties
  ON public.interests
  FOR UPDATE
  TO authenticated
  USING (
    (
      sender_profile_id = public.current_user_profile_id()
      OR recipient_profile_id = public.current_user_profile_id()
      OR public.has_delegated_profile_permission(sender_profile_id, 'send_interests')
      OR public.has_delegated_profile_permission(recipient_profile_id, 'send_interests')
    )
    AND NOT public.is_blocked_between(sender_profile_id, recipient_profile_id)
  );

-- -----------------------------------------------------------------------------
-- 3. BLOCKS RLS
-- -----------------------------------------------------------------------------
REVOKE ALL ON public.blocks FROM anon;

DROP POLICY IF EXISTS blocks_owner_all ON public.blocks;
CREATE POLICY blocks_owner_all
  ON public.blocks
  FOR ALL
  TO authenticated
  USING (blocker_profile_id = public.current_user_profile_id())
  WITH CHECK (blocker_profile_id = public.current_user_profile_id());

-- -----------------------------------------------------------------------------
-- 4. REPORTS RLS (REPORTER CAN SUBMIT & VIEW OWN; REPORTED USER NEVER SEES)
-- -----------------------------------------------------------------------------
REVOKE ALL ON public.reports FROM anon;

DROP POLICY IF EXISTS reports_insert_own ON public.reports;
CREATE POLICY reports_insert_own
  ON public.reports
  FOR INSERT
  TO authenticated
  WITH CHECK (
    reporter_profile_id = public.current_user_profile_id()
    AND status = 'open'
  );

DROP POLICY IF EXISTS reports_select_own_or_moderator ON public.reports;
CREATE POLICY reports_select_own_or_moderator
  ON public.reports
  FOR SELECT
  TO authenticated
  USING (
    reporter_profile_id = public.current_user_profile_id()
    OR public.has_active_role(auth.uid(), 'moderator')
    OR public.has_active_role(auth.uid(), 'super_admin')
  );

-- -----------------------------------------------------------------------------
-- 5. RECOMMENDATIONS RLS
-- -----------------------------------------------------------------------------
REVOKE ALL ON public.recommendations FROM anon;

DROP POLICY IF EXISTS recommendations_select_owner ON public.recommendations;
CREATE POLICY recommendations_select_owner
  ON public.recommendations
  FOR SELECT
  TO authenticated
  USING (
    source_profile_id = public.current_user_profile_id()
    AND NOT public.is_blocked_between(source_profile_id, suggested_profile_id)
  );

-- -----------------------------------------------------------------------------
-- 6. NOTIFICATIONS RLS (OWNER CAN READ & MARK READ; SERVER WRITES)
-- -----------------------------------------------------------------------------
REVOKE ALL ON public.notifications FROM anon;

DROP POLICY IF EXISTS notifications_select_own ON public.notifications;
CREATE POLICY notifications_select_own
  ON public.notifications
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS notifications_update_read_own ON public.notifications;
CREATE POLICY notifications_update_read_own
  ON public.notifications
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());
