-- =============================================================================
-- SAANJH Matrimony — Phase 3: Profiles, Private Data Separation,
-- Private Photo Storage & Strict Default-Deny RLS Policies
-- Migration: 202612180003_phase3_profiles_privacy_rls.sql
-- Target: PostgreSQL / Supabase
--
-- SECURITY GUARANTEES:
-- 1. profile_private is NEVER readable by anon, other members, or support_agent.
-- 2. Discoverable profiles expose ONLY calculated age (never exact date_of_birth)
--    and strictly limited searchable fields for published + discoverable rows.
-- 3. Private photo storage buckets are strictly private (public = false);
--    anonymous downloads are denied; signed URLs are issued server-side only.
-- 4. Family managers can edit only when delegation status = 'active',
--    revoked_at IS NULL, and the exact granular permission flag is TRUE.
-- =============================================================================

-- Helper: check whether an authenticated user has a specific active family delegation right
CREATE OR REPLACE FUNCTION public.has_delegated_profile_permission(
  p_profile_id UUID,
  p_permission TEXT
)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.family_delegations fd
    WHERE fd.profile_id = p_profile_id
      AND fd.manager_user_id = auth.uid()
      AND fd.status = 'active'
      AND fd.owner_approved_at IS NOT NULL
      AND fd.revoked_at IS NULL
      AND (
        (p_permission = 'edit_basic' AND fd.can_edit_basic_profile = TRUE)
        OR (p_permission = 'manage_preferences' AND fd.can_manage_preferences = TRUE)
        OR (p_permission = 'upload_photos' AND fd.can_upload_photos = TRUE)
        OR (p_permission = 'send_interests' AND fd.can_send_interests = TRUE)
        OR (p_permission = 'approve_contact' AND fd.can_approve_contact_sharing = TRUE)
      )
  );
$$;

REVOKE ALL ON FUNCTION public.has_delegated_profile_permission(UUID, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_delegated_profile_permission(UUID, TEXT) TO authenticated;

-- -----------------------------------------------------------------------------
-- 1. PROFILES (SEARCHABLE / LIMITED TABLE) RLS
-- -----------------------------------------------------------------------------
REVOKE ALL ON public.profiles FROM anon;

DROP POLICY IF EXISTS profiles_select_owner_or_manager ON public.profiles;
CREATE POLICY profiles_select_owner_or_manager
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (
    owner_user_id = auth.uid()
    OR public.has_delegated_profile_permission(id, 'edit_basic')
    OR public.has_delegated_profile_permission(id, 'manage_preferences')
    OR public.has_delegated_profile_permission(id, 'upload_photos')
  );

DROP POLICY IF EXISTS profiles_update_owner_or_manager ON public.profiles;
CREATE POLICY profiles_update_owner_or_manager
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (
    owner_user_id = auth.uid()
    OR public.has_delegated_profile_permission(id, 'edit_basic')
  )
  WITH CHECK (
    owner_user_id = auth.uid()
    OR public.has_delegated_profile_permission(id, 'edit_basic')
  );

-- Safe discovery view for registered, active members ONLY.
-- Exposes calculated age (never exact date_of_birth), excludes non-published/hidden/paused/suspended/deleted.
CREATE OR REPLACE VIEW public.discoverable_profiles_limited
WITH (security_invoker = false)
AS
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
WHERE ua.account_status = 'active'
  AND (ua.email_verified = TRUE OR ua.phone_verified = TRUE)
  AND p.profile_status = 'published'
  AND p.discoverable = TRUE;

REVOKE ALL ON public.discoverable_profiles_limited FROM PUBLIC;
REVOKE ALL ON public.discoverable_profiles_limited FROM anon;
GRANT SELECT ON public.discoverable_profiles_limited TO authenticated;

-- -----------------------------------------------------------------------------
-- 2. PROFILE_PRIVATE (STRICTLY RESTRICTED PERSONAL & CONTACT TABLE)
-- -----------------------------------------------------------------------------
REVOKE ALL ON public.profile_private FROM PUBLIC;
REVOKE ALL ON public.profile_private FROM anon;

-- Owner ONLY can read/update their own private contact & personal details.
-- Other members, family managers, support_agent, and anon have ZERO direct SELECT access.
-- Contact sharing to another member occurs ONLY via server-verified RPC after mutual consent (Phase 5).
DROP POLICY IF EXISTS profile_private_owner_select ON public.profile_private;
CREATE POLICY profile_private_owner_select
  ON public.profile_private
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.profiles p
      WHERE p.id = profile_private.profile_id
        AND p.owner_user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS profile_private_owner_upsert ON public.profile_private;
CREATE POLICY profile_private_owner_upsert
  ON public.profile_private
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.profiles p
      WHERE p.id = profile_private.profile_id
        AND p.owner_user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.profiles p
      WHERE p.id = profile_private.profile_id
        AND p.owner_user_id = auth.uid()
    )
  );

-- Prevent authenticated users from modifying private_admin_notes even on their own row
REVOKE UPDATE (private_admin_notes) ON public.profile_private FROM authenticated;

-- -----------------------------------------------------------------------------
-- 3. PROFILE_PREFERENCES RLS
-- -----------------------------------------------------------------------------
REVOKE ALL ON public.profile_preferences FROM anon;

DROP POLICY IF EXISTS profile_preferences_owner_or_manager ON public.profile_preferences;
CREATE POLICY profile_preferences_owner_or_manager
  ON public.profile_preferences
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.profiles p
      WHERE p.id = profile_preferences.profile_id
        AND (
          p.owner_user_id = auth.uid()
          OR public.has_delegated_profile_permission(p.id, 'manage_preferences')
        )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.profiles p
      WHERE p.id = profile_preferences.profile_id
        AND (
          p.owner_user_id = auth.uid()
          OR public.has_delegated_profile_permission(p.id, 'manage_preferences')
        )
    )
  );

-- -----------------------------------------------------------------------------
-- 4. PROFILE_PHOTOS METADATA RLS
-- -----------------------------------------------------------------------------
REVOKE ALL ON public.profile_photos FROM anon;

DROP POLICY IF EXISTS profile_photos_owner_or_manager ON public.profile_photos;
CREATE POLICY profile_photos_owner_or_manager
  ON public.profile_photos
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.profiles p
      WHERE p.id = profile_photos.profile_id
        AND (
          p.owner_user_id = auth.uid()
          OR public.has_delegated_profile_permission(p.id, 'upload_photos')
        )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.profiles p
      WHERE p.id = profile_photos.profile_id
        AND (
          p.owner_user_id = auth.uid()
          OR public.has_delegated_profile_permission(p.id, 'upload_photos')
        )
    )
  );

-- -----------------------------------------------------------------------------
-- 5. ACCOUNT_DELETION_REQUESTS RLS
-- -----------------------------------------------------------------------------
REVOKE ALL ON public.account_deletion_requests FROM anon;

DROP POLICY IF EXISTS account_deletion_select_own ON public.account_deletion_requests;
CREATE POLICY account_deletion_select_own
  ON public.account_deletion_requests
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS account_deletion_insert_own ON public.account_deletion_requests;
CREATE POLICY account_deletion_insert_own
  ON public.account_deletion_requests
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id AND status = 'requested');

-- -----------------------------------------------------------------------------
-- 6. PRIVATE SUPABASE STORAGE BUCKETS (WHEN RUNNING ON SUPABASE)
-- -----------------------------------------------------------------------------
-- Guarded with DO block so plain PostgreSQL test instances without storage schema succeed cleanly.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'storage' AND table_name = 'buckets'
  ) THEN
    INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    VALUES
      ('profile-photos-original', 'profile-photos-original', FALSE, 5242880, ARRAY['image/jpeg','image/png','image/webp']),
      ('profile-photos-blurred', 'profile-photos-blurred', FALSE, 1048576, ARRAY['image/webp','image/jpeg'])
    ON CONFLICT (id) DO NOTHING;
  END IF;
END
$$;
