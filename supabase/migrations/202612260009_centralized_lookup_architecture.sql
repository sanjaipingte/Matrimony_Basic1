-- ==============================================================================
-- SAANJH Matrimony — Centralized Lookup Management Architecture
-- Migration: 202612260009_centralized_lookup_architecture.sql
--
-- Non-destructive, transaction-controlled, idempotent PostgreSQL 13–17 migration.
-- Preserves all existing user data, tables, and columns.
-- ==============================================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Centralized Lookup Categories
CREATE TABLE IF NOT EXISTS public.lookup_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_code TEXT NOT NULL UNIQUE,
  category_name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  lookup_type TEXT NOT NULL
    CHECK (lookup_type IN (
      'single_select',
      'multi_select',
      'dependent',
      'admin_managed',
      'system_status',
      'static_enum',
      'reference_data'
    )),
  parent_category_code TEXT REFERENCES public.lookup_categories(category_code) ON DELETE SET NULL,
  is_system BOOLEAN NOT NULL DEFAULT FALSE,
  allow_custom_other BOOLEAN NOT NULL DEFAULT FALSE,
  source_reference TEXT NOT NULL DEFAULT 'SAANJH Excel Workbook',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Centralized Lookup Values (supports hierarchical parent-child relationships)
CREATE TABLE IF NOT EXISTS public.lookup_values (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES public.lookup_categories(id) ON DELETE RESTRICT,
  category_code TEXT NOT NULL REFERENCES public.lookup_categories(category_code) ON DELETE RESTRICT,
  lookup_code TEXT NOT NULL,
  display_value TEXT NOT NULL,
  parent_lookup_id UUID REFERENCES public.lookup_values(id) ON DELETE RESTRICT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_system BOOLEAN NOT NULL DEFAULT FALSE,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT lookup_values_code_nonempty CHECK (LENGTH(TRIM(lookup_code)) > 0),
  CONSTRAINT lookup_values_label_nonempty CHECK (LENGTH(TRIM(display_value)) > 0),
  CONSTRAINT lookup_values_no_self_parent CHECK (parent_lookup_id IS NULL OR parent_lookup_id <> id),
  CONSTRAINT lookup_values_category_code_unique UNIQUE (category_code, lookup_code)
);

-- Prevent duplicate display labels within the same category + parent (case-insensitive)
CREATE UNIQUE INDEX IF NOT EXISTS idx_lookup_values_unique_label_per_parent
  ON public.lookup_values (
    category_code,
    COALESCE(parent_lookup_id, '00000000-0000-0000-0000-000000000000'::uuid),
    LOWER(TRIM(display_value))
  );

CREATE INDEX IF NOT EXISTS idx_lookup_values_cat_active_order
  ON public.lookup_values (category_code, is_active, display_order, display_value);

CREATE INDEX IF NOT EXISTS idx_lookup_values_parent_active_order
  ON public.lookup_values (parent_lookup_id, is_active, display_order);

CREATE INDEX IF NOT EXISTS idx_lookup_values_lower_display
  ON public.lookup_values (LOWER(display_value));

-- 3. Automatic updated_at maintenance trigger
CREATE OR REPLACE FUNCTION public.touch_lookup_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_lookup_categories_updated_at ON public.lookup_categories;
CREATE TRIGGER trg_lookup_categories_updated_at
  BEFORE UPDATE ON public.lookup_categories
  FOR EACH ROW EXECUTE FUNCTION public.touch_lookup_updated_at();

DROP TRIGGER IF EXISTS trg_lookup_values_updated_at ON public.lookup_values;
CREATE TRIGGER trg_lookup_values_updated_at
  BEFORE UPDATE ON public.lookup_values
  FOR EACH ROW EXECUTE FUNCTION public.touch_lookup_updated_at();

-- 4. Safe, non-destructive widening of existing profiles CHECK constraints
--    to support all workbook values while preserving 100% of existing rows.
ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_profile_created_by_check;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_profile_created_by_check
  CHECK (profile_created_by IN (
    'self',
    'father',
    'mother',
    'son',
    'daughter',
    'brother',
    'sister',
    'spouse_partner',
    'relative',
    'friend',
    'guardian',
    'other'
  ));

ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_marital_status_check;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_marital_status_check
  CHECK (marital_status IN (
    'never_married',
    'divorced',
    'widowed',
    'separated',
    'awaiting_divorce',
    'other',
    'prefer_not_to_say'
  ));

COMMIT;
