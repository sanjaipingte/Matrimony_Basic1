-- =============================================================================
-- SAANJH Matrimony — Phase 6: Configurable Plans, Orders, Payments,
-- Subscriptions & Idempotent Webhook Processing RLS
-- Migration: 202612180006_phase6_commerce_rls.sql
-- Target: PostgreSQL / Supabase
--
-- SECURITY GUARANTEES:
-- 1. Clients can read active plans & their own orders/payments/subscriptions ONLY.
-- 2. Clients have ZERO INSERT/UPDATE/DELETE privileges on plans, plan_features,
--    orders, payments, subscriptions, or webhook_events.
-- 3. Subscription activation happens strictly server-side after HMAC webhook
--    verification and UNIQUE(provider, provider_event_id) idempotency check.
-- =============================================================================

REVOKE ALL ON public.plans FROM anon;
REVOKE ALL ON public.plan_features FROM anon;
REVOKE ALL ON public.orders FROM anon;
REVOKE ALL ON public.payments FROM anon;
REVOKE ALL ON public.subscriptions FROM anon;
REVOKE ALL ON public.webhook_events FROM anon;

REVOKE INSERT, UPDATE, DELETE ON public.plans FROM authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.plan_features FROM authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.orders FROM authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.payments FROM authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.subscriptions FROM authenticated;
REVOKE ALL ON public.webhook_events FROM authenticated;

DROP POLICY IF EXISTS plans_select_active ON public.plans;
CREATE POLICY plans_select_active
  ON public.plans
  FOR SELECT
  TO authenticated
  USING (is_active = TRUE OR public.has_active_role(auth.uid(), 'super_admin'));

DROP POLICY IF EXISTS plan_features_select_active ON public.plan_features;
CREATE POLICY plan_features_select_active
  ON public.plan_features
  FOR SELECT
  TO authenticated
  USING (TRUE);

DROP POLICY IF EXISTS orders_select_own ON public.orders;
CREATE POLICY orders_select_own
  ON public.orders
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR public.has_active_role(auth.uid(), 'super_admin'));

DROP POLICY IF EXISTS payments_select_own ON public.payments;
CREATE POLICY payments_select_own
  ON public.payments
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = payments.order_id
        AND (o.user_id = auth.uid() OR public.has_active_role(auth.uid(), 'super_admin'))
    )
  );

DROP POLICY IF EXISTS subscriptions_select_own ON public.subscriptions;
CREATE POLICY subscriptions_select_own
  ON public.subscriptions
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR public.has_active_role(auth.uid(), 'super_admin'));

-- Seed default illustrative plans (admin-configurable without code changes)
INSERT INTO public.plans (plan_code, plan_name, description, price_paise, currency, duration_days, display_order)
VALUES
  ('BASIC', 'SAANJH Basic', 'Free profile and limited discovery', 0, 'INR', NULL, 1),
  ('PREMIUM_3M', 'SAANJH Premium', 'Illustrative advanced self-service membership', 199900, 'INR', 90, 2),
  ('ELITE_3M', 'SAANJH Elite', 'Illustrative Premium plus dedicated human matchmaker', 499900, 'INR', 90, 3)
ON CONFLICT (plan_code) DO NOTHING;
