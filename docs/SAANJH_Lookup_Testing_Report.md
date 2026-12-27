# SAANJH Lookup Testing Report

**Date:** 2026-12-26  
**Environment:** Next.js 16.5.3 (Turbopack), React 19.3.1, TypeScript 5.8.3, Vitest 5.1.2, PostgreSQL 17 (`saanjh_db`)

---

## 1. Automated Verification Summary

| Verification Gate | Command / Scope | Result |
|---|---|---|
| **Full Unit, UI & Regression Suite** | `npm.cmd run test` (12 test files) | **PASSED — 12/12 files (`48 passed`, `0 failed`)** |
| **Live PostgreSQL 17 Lookup E2E** | `SAANJH_ENABLE_PG_IN_TESTS=true npx.cmd vitest run tests/lookup-management.test.ts -t "verifies live PostgreSQL"` | **PASSED — 50 categories, 1,100 values, Admin CRUD & duplicate guard verified live against `saanjh_db`** |
| **Seed Idempotency Check** | Executed `202612260010_seed_centralized_lookups.sql` twice consecutively with `-v ON_ERROR_STOP=1` | **PASSED — 0 errors, 0 duplicate rows (50 categories, 1,100 values)** |
| **ESLint Strict Check** | `npx.cmd eslint . --max-warnings=0` | **PASSED — 0 errors, 0 warnings** |
| **TypeScript Typecheck** | `npm.cmd run typecheck` (`tsc --noEmit`) | **PASSED — 0 errors** |
| **Next.js Production Build** | `npm.cmd run build` | **PASSED — 60 routes built cleanly (including `/api/lookups`, `/api/admin/lookups`, `/api/admin/lookups/[id]`)** |
| **Existing User Data Integrity** | Verified `public.profiles` before and after migration & testing | **PASSED — Existing published member profile 100% preserved untouched** |

---

## 2. Section 12 Checklist Verification Matrix (15/15 Passed)

| # | Requirement Tested | Verification Evidence | Status |
|---|---|---|---|
| 1 | All 42 workbook lookup entries reviewed | Audited sheet `Lookup Values` (`A1:D43`), mapped in `SAANJH_Lookup_Field_Mapping.md`, all 42 seeded | PASS |
| 2 | All applicable lookup values populated | 1,100 values across 50 categories in `saanjh_db` (ISO 3166 countries, Indian states/UTs & cities, hierarchies, Rashis, Nakshatras, INR bands, currencies, etc.) | PASS |
| 3 | Missing lookup categories identified & implemented | 8 existing-field lookups discovered & implemented (`height_cm`, `seeking`, `children_preference`, `report_category`, `block_reason`, `support_ticket_category`, `contact_topic`, `preferred_language`) | PASS |
| 4 | Lookup values load correctly | Verified via `/api/lookups` (`Cache-Control: no-store`), `useLookups` hook, and `tests/lookup-management.test.ts` | PASS |
| 5 | Values save correctly | Verified widened `profile_created_by` (`guardian`, `son`), `marital_status` (`awaiting_divorce`), `relationship` (`uncle_aunt`), `height_cm`, and multi-select preferences | PASS |
| 6 | Existing profile records remain intact | Pre-migration `pg_dump` backup taken; existing published profile (`San` / Pune / Maharashtra / India) preserved cleanly | PASS |
| 7 | Editing existing profiles works | `SearchableLookupSelect` preserves saved/legacy/inactive values (`"(Saved)"`) without data loss | PASS |
| 8 | Dependent dropdowns work | `Country -> State/Province -> City/Town` and `Religion -> Community -> Sub-caste` verified in `useLookups`, `ProfileWizard`, `OnboardingWorkspace`, `DiscoveryWorkspace`, and unit tests | PASS |
| 9 | Multi-select controls work | `MultiSelectLookupControl` verified in `tests/lookup-ui.test.tsx` (multi-select chips, search, Clear, custom Other, wildcard `No preference` / `No bar`) | PASS |
| 10 | Search and filtering work | Verified `searchDiscoverableProfiles` across `country`, `state`, `city`, `maritalStatus`, `religion`, `community`, `subCommunity`, `motherTongue`, `educationLevel`, `professionCategory`, and wildcard filters | PASS |
| 11 | Admin lookup management works | Verified `AdminLookupManager` + `/api/admin/lookups` & `/api/admin/lookups/[id]` (view categories/values, search, add, edit, reorder sequence, parent link, activate/deactivate, usage/dependency counts, RBAC) | PASS |
| 12 | Duplicate values are prevented | Blocked at both PostgreSQL (`UNIQUE` + case-insensitive unique index per parent) and service layer (`409 DUPLICATE_LOOKUP_VALUE`) | PASS |
| 13 | Inactive values are handled correctly | Deactivating hides values from active member dropdowns while keeping existing profile values intact and viewable when editing | PASS |
| 14 | No new data-capture fields introduced | Zero new columns on `user_accounts`, `profiles`, `profile_private`, `profile_preferences`; zero new capture fields on Registration, Profile, or Partner Preferences | PASS |
| 15 | Existing application functionality continues working | All Phase 1–10 regression suites (public site, auth/OTP, disabled-verification flow, profiles/photos, discovery/interests, consent, commerce webhooks, RBAC/admin MFA) pass 100% | PASS |
