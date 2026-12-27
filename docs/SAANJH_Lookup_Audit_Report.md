# SAANJH Lookup Audit Report

**Date:** 2026-12-26  
**Database Audited:** `saanjh_db` (PostgreSQL 17 on `localhost:5432`)  
**Reference Workbook:** `Matrimony_Website_Concise_Profile_and_Lookups2.xlsx` (Sheet: `Lookup Values`, 42 lookup definitions)

---

## 1. Executive Summary

A full-stack audit was conducted across the existing SAANJH Matrimony application (`src/app`, `src/components`, `src/services`, `src/lib/validation`, `src/types/database.ts`, `SAANJH_PostgreSQL_Standalone.sql`, and live PostgreSQL `saanjh_db`).

### Key Pre-Enhancement Findings
1. **No Centralized Lookup Tables Existed:** `saanjh_db` contained 27 tables (`user_accounts`, `profiles`, `profile_private`, `profile_preferences`, `profile_photos`, `family_delegations`, `interests`, `plans`, `orders`, `payments`, `subscriptions`, etc.), but **zero** centralized lookup/master tables.
2. **Hardcoded / Fragmented Dropdown Lists:** Marital status, profile creator, family manager relationship, photo visibility, safety report categories, support ticket categories, and contact topics were duplicated across client components (`OnboardingWorkspace.tsx`, `ProfileWizard.tsx`, `DiscoveryWorkspace.tsx`, `SupportWorkspace.tsx`, `ContactComposer.tsx`) and Zod schemas (`auth.ts`, `profile.ts`, `discovery.ts`).
3. **Free-Text Fields Lacking Reference Lookups:** Existing profile and preference columns (`gender`, `seeking`, `country`, `state`, `city`, `mother_tongue`, `religion`, `community`, `sub_community`, `education_level`, `profession_category`, `height_cm`, `income_private`, `children_preference`, and comma-separated partner preference lists) were captured as raw text inputs or raw numbers, creating inconsistent values and poor filtering accuracy.
4. **Incomplete Enum Coverage vs. Excel Workbook:**
   - `profiles.profile_created_by` CHECK constraint only allowed 6 values (`self`, `father`, `mother`, `brother`, `sister`, `relative`) instead of all 12 workbook values.
   - `profiles.marital_status` CHECK constraint only allowed 5 values (missing `awaiting_divorce` and `other`).
   - `family_delegations.relationship` UI only offered 5 values instead of all 13 workbook `Creator relationship` values.
5. **No Admin Lookup Management UI:** Super admins could edit commercial plan prices in `/admin`, but had no UI to manage lookup categories, values, parent-child hierarchies, display sequences, deactivation, or profile usage dependencies.
6. **Existing Live Data Audited (`saanjh_db`):**
   - `public.user_accounts`: 1 active member record.
   - `public.profiles`: 1 published profile (`profile_created_by = 'self'`, `marital_status = 'never_married'`, `city = 'Pune'`, `state = 'Maharashtra'`, `country = 'India'`, `seeking = 'Thoughtful, values-aligned life partner for me'`, `profile_status = 'published'`).
   - `public.plans`: 3 plans (`BASIC = ₹0`, `PREMIUM_3M = ₹1,999`, `ELITE_3M = ₹4,999`, `currency = 'INR'`).
   - All existing values were confirmed compatible and preserved without data loss.

---

## 2. Audit Scope Checked

| Layer | Audited Locations |
|---|---|
| **Registration & Onboarding** | `src/components/auth/RegisterForm.tsx`, `src/components/onboarding/OnboardingWorkspace.tsx`, `src/lib/validation/auth.ts` |
| **Profile Creation & Editing** | `src/components/profile/ProfileWizard.tsx`, `src/services/profiles/profile-service.ts`, `src/lib/validation/profile.ts` |
| **Partner Preferences** | `src/components/profile/ProfileWizard.tsx` (Tab 3), `public.profile_preferences`, `src/lib/validation/profile.ts` |
| **Discovery & Filtering** | `src/components/discovery/DiscoveryWorkspace.tsx`, `src/app/api/discovery/route.ts`, `src/services/discovery/discovery-service.ts`, `src/lib/validation/discovery.ts` |
| **Admin Dashboard** | `src/app/admin/page.tsx`, `src/components/admin/AdminConsole.tsx`, `src/services/admin/admin-service.ts` |
| **Support & Public Contact** | `src/components/support/SupportWorkspace.tsx`, `src/components/sections/ContactComposer.tsx` |
| **Database Schema** | `SAANJH_PostgreSQL_Standalone.sql`, `supabase/migrations/*`, live `saanjh_db` PostgreSQL 17 |

---

## 3. Compliance With Critical Restrictions

- **Zero new data-capture fields** added to Registration, Profile, or Partner Preferences.
- **Zero existing fields removed** or renamed.
- **Zero existing user data deleted or overwritten**; pre-migration `pg_dump` backup completed before DDL execution.
- **Same PostgreSQL database (`saanjh_db`)** reused; no third-party lookup SaaS introduced.
- Existing SAANJH branding, typography, navigation, and privacy architecture preserved intact.
