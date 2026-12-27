# SAANJH Lookup Database Changes

**Database:** `saanjh_db` (PostgreSQL 17)  
**Pre-Migration Backup:** Taken via `pg_dump.exe` before any schema change (`saanjh_db_pre_lookup_backup_20261226.sql`).

---

## 1. Centralized Tables Added (No Existing Tables or Columns Dropped)

### Table 1: `public.lookup_categories`
Stores category metadata, hierarchy linkage, system-protection flags, and source attribution.

| Column | Type | Constraints / Purpose |
|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` |
| `category_code` | `TEXT` | `NOT NULL UNIQUE` (e.g., `country`, `state_province`, `religion`) |
| `category_name` | `TEXT` | `NOT NULL` |
| `description` | `TEXT` | `NOT NULL DEFAULT ''` |
| `lookup_type` | `TEXT` | `CHECK` enum (`single_select`, `multi_select`, `dependent`, `admin_managed`, `system_status`, `static_enum`, `reference_data`) |
| `parent_category_code` | `TEXT` | Self-referencing FK to `lookup_categories(category_code) ON DELETE SET NULL` |
| `is_system` | `BOOLEAN` | `NOT NULL DEFAULT FALSE` — protects system-controlled status categories |
| `allow_custom_other` | `BOOLEAN` | `NOT NULL DEFAULT FALSE` |
| `source_reference` | `TEXT` | Documents Excel entry or authoritative standard (ISO 3166, ISO 639, ISO 4217, etc.) |
| `display_order` | `INTEGER` | `NOT NULL DEFAULT 0` |
| `is_active` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | Auto-maintained via trigger `trg_lookup_categories_updated_at` |

### Table 2: `public.lookup_values`
Stores all centralized lookup items and parent-child hierarchies.

| Column | Type | Constraints / Purpose |
|---|---|---|
| `id` | `UUID` | `PRIMARY KEY DEFAULT gen_random_uuid()` |
| `category_id` | `UUID` | `NOT NULL REFERENCES public.lookup_categories(id) ON DELETE RESTRICT` |
| `category_code` | `TEXT` | `NOT NULL REFERENCES public.lookup_categories(category_code) ON DELETE RESTRICT` |
| `lookup_code` | `TEXT` | `NOT NULL`, unique per `category_code` (`UNIQUE (category_code, lookup_code)`) |
| `display_value` | `TEXT` | `NOT NULL`, case-insensitive unique per `(category_code, parent_lookup_id)` |
| `parent_lookup_id` | `UUID` | Self-referencing FK `REFERENCES public.lookup_values(id) ON DELETE RESTRICT` |
| `display_order` | `INTEGER` | `NOT NULL DEFAULT 0` |
| `is_active` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` |
| `is_system` | `BOOLEAN` | `NOT NULL DEFAULT FALSE` |
| `metadata` | `JSONB` | `NOT NULL DEFAULT '{}'::jsonb` (ISO codes, cm/ft-in metadata, wildcard flags) |
| `created_at` / `updated_at` | `TIMESTAMPTZ` | Auto-maintained via trigger `trg_lookup_values_updated_at` |

---

## 2. Indexes & Integrity Guards Created
- `lookup_values_category_code_unique`: `UNIQUE (category_code, lookup_code)`
- `idx_lookup_values_unique_label_per_parent`: unique index on `(category_code, COALESCE(parent_lookup_id, nil-uuid), LOWER(TRIM(display_value)))` — guarantees zero duplicate display values within the same category & parent.
- `idx_lookup_values_cat_active_order`: fast active ordered reads per category.
- `idx_lookup_values_parent_active_order`: fast dependent dropdown queries.
- `idx_lookup_values_lower_display`: fast case-insensitive admin search.
- `lookup_values_no_self_parent`: prevents circular self-parent references.

---

## 3. Non-Destructive CHECK Constraint Widening on `public.profiles`
To support all Excel workbook values while preserving 100% of existing member rows:
1. `profiles_profile_created_by_check`: widened from 6 values to all **12** workbook values (`self`, `father`, `mother`, `son`, `daughter`, `brother`, `sister`, `spouse_partner`, `relative`, `friend`, `guardian`, `other`).
2. `profiles_marital_status_check`: widened from 5 values to all **7** workbook values (`never_married`, `divorced`, `widowed`, `separated`, `awaiting_divorce`, `other`, `prefer_not_to_say`).

---

## 4. Hierarchical Chains Verified in `saanjh_db`
- **Location:** `country` (195 ISO 3166-1 countries) → `state_province` (all 36 Indian States/UTs + diaspora states/provinces) → `city_town` (160+ major Indian & international cities + `Other`).
- **Faith & Community:** `religion` → `community_denomination` → `caste_subcaste`.
- **Education:** `education_level` → `education_stream` → `degree_qualification`.
