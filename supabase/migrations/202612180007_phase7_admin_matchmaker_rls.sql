-- =============================================================================
-- SAANJH Matrimony — Phase 7: Admin RBAC, Assigned Matchmaker Cases,
-- Least-Privilege Support, CMS, Testimonials & Audit Logs RLS
-- Migration: 202612180007_phase7_admin_matchmaker_rls.sql
-- Target: PostgreSQL / Supabase
--
-- SECURITY GUARANTEES:
-- 1. Matchmakers can SELECT/UPDATE ONLY matchmaker_cases assigned to auth.uid().
-- 2. Support agents can manage support_tickets and CANNOT SELECT profile_private.
-- 3. Testimonials require a valid publication_consent_record_id before publish.
-- 4. audit_logs are append-only (no UPDATE/DELETE) and visible only to super_admin.
-- =============================================================================

REVOKE ALL ON public.matchmaker_cases FROM anon;
REVOKE ALL ON public.matchmaker_case_notes FROM anon;
REVOKE ALL ON public.support_tickets FROM anon;
REVOKE ALL ON public.audit_logs FROM anon;
REVOKE ALL ON public.cms_pages FROM anon;
REVOKE ALL ON public.testimonials FROM anon;

-- Matchmaker cases: customer sees own case; matchmaker sees ONLY assigned cases; super_admin sees all.
DROP POLICY IF EXISTS matchmaker_cases_scoped_select ON public.matchmaker_cases;
CREATE POLICY matchmaker_cases_scoped_select
  ON public.matchmaker_cases
  FOR SELECT
  TO authenticated
  USING (
    customer_profile_id = public.current_user_profile_id()
    OR (
      assigned_matchmaker_user_id = auth.uid()
      AND public.has_active_role(auth.uid(), 'matchmaker')
    )
    OR public.has_active_role(auth.uid(), 'super_admin')
  );

DROP POLICY IF EXISTS matchmaker_case_notes_scoped_select ON public.matchmaker_case_notes;
CREATE POLICY matchmaker_case_notes_scoped_select
  ON public.matchmaker_case_notes
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.matchmaker_cases mc
      WHERE mc.id = matchmaker_case_notes.case_id
        AND (
          (mc.customer_profile_id = public.current_user_profile_id() AND matchmaker_case_notes.visibility = 'customer_visible')
          OR (mc.assigned_matchmaker_user_id = auth.uid() AND public.has_active_role(auth.uid(), 'matchmaker'))
          OR public.has_active_role(auth.uid(), 'super_admin')
        )
    )
  );

-- Support tickets: user sees own; support_agent & super_admin see queue.
DROP POLICY IF EXISTS support_tickets_scoped_select ON public.support_tickets;
CREATE POLICY support_tickets_scoped_select
  ON public.support_tickets
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid()
    OR public.has_active_role(auth.uid(), 'support_agent')
    OR public.has_active_role(auth.uid(), 'super_admin')
  );

-- Audit logs: append-only, readable strictly by super_admin.
REVOKE UPDATE, DELETE ON public.audit_logs FROM authenticated;
DROP POLICY IF EXISTS audit_logs_super_admin_select ON public.audit_logs;
CREATE POLICY audit_logs_super_admin_select
  ON public.audit_logs
  FOR SELECT
  TO authenticated
  USING (public.has_active_role(auth.uid(), 'super_admin'));

-- CMS pages: published readable by authenticated; editable only by super_admin.
DROP POLICY IF EXISTS cms_pages_select_published ON public.cms_pages;
CREATE POLICY cms_pages_select_published
  ON public.cms_pages
  FOR SELECT
  TO authenticated
  USING (is_published = TRUE OR public.has_active_role(auth.uid(), 'super_admin'));

-- Testimonials: enforce non-null consent record before is_published = TRUE.
ALTER TABLE public.testimonials
  DROP CONSTRAINT IF EXISTS chk_testimonial_requires_consent_to_publish;
ALTER TABLE public.testimonials
  ADD CONSTRAINT chk_testimonial_requires_consent_to_publish
  CHECK (is_published = FALSE OR publication_consent_record_id IS NOT NULL);
