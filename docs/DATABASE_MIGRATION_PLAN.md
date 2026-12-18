# SAANJH Matrimony — Database Migration & Security Plan

This plan builds on [SAANJH_Database_Design_and_SQL.txt](SAANJH_Database_Design_and_SQL.txt) and translates it into a version-controlled, security-reviewed Supabase/PostgreSQL migration sequence.

> [!CAUTION]
> **No real member data may be loaded into any environment until Migrations `0001` through `0003` are applied AND the automated RLS and access-control test suite passes 100%.**

---

## 1. Planned Migration Sequence (`supabase/migrations/`)

| Order | Migration File | Status | Purpose |
| :---: | :--- | :---: | :--- |
| 1 | `202612180001_initial_schema.sql` | **Drafted (Phase 0)** | Core 26 tables, constraints, `updated_at` trigger helper, performance indexes, and `user_roles` / `shortlists` security additions identified during architecture review. |
| 2 | `202612180002_rls_and_security_functions.sql` | Planned (Phase 2/3) | Enable `FORCE ROW LEVEL SECURITY` on every public schema table (default deny), create least-privilege policies for `member`, `family_manager`, `matchmaker`, `support_agent`, and `admin`, plus safe `SECURITY DEFINER` RPCs for limited discovery and mutual-consent contact release. |
| 3 | `202612180003_private_storage_buckets.sql` | Planned (Phase 3) | Create private Supabase Storage buckets (`profile-photos-original`, `profile-photos-blurred`), enforce MIME/size validation and server-verified signed URL delivery. No public bucket for member photos. |
| 4 | `202612180004_seed_configurable_plans.sql` | Planned (Phase 6) | Seed illustrative Basic, Premium, and Elite plans (`plans` + `plan_features`) configurable via Admin without code deployments. |
| 5 | `202612180005_audit_and_retention_jobs.sql` | Planned (Phase 7/9) | Retention schedules for expired OTPs, expired interests, subscription expiry downgrades, and approved account deletion workflows. |

---

## 2. Security Review Enhancements Over the Starter SQL

During Phase 0 review of `SAANJH_Database_Design_and_SQL.txt`, the following hardening items were identified and incorporated into our migration design:

1. **Explicit Staff Role Separation (`user_roles`):** The starter SQL references assigned admins, matchmakers, and support agents but did not define a role mapping table. We add `public.user_roles` (`member`, `support_agent`, `matchmaker`, `moderator`, `super_admin`) with strict immutability from client tokens so RLS policies can enforce least privilege cleanly.
2. **Adult Eligibility Constraint (`18+`):** Strengthen `profiles.date_of_birth` check from `<= CURRENT_DATE` to `date_of_birth <= (CURRENT_DATE - INTERVAL '18 years')` (or enforce via immutable validation trigger, since `CURRENT_DATE` in `CHECK` can behave differently across restore/replication — we will enforce via a BEFORE INSERT/UPDATE trigger in PostgreSQL!).
3. **Shortlist Entity (`shortlists`):** Phase 4 requires member shortlisting; adding `public.shortlists` (`owner_profile_id`, `shortlisted_profile_id`, unique pair, `owner <> shortlisted`) keeps discovery state clean.
4. **Mutual Contact-Sharing Consent Integrity:**
   - `contact_share_requests` must verify that `approved_fields` is always a subset of `requested_fields` (`approved_fields <@ requested_fields`).
   - Add `requester_confirmed_at` / mutual consent checks and verify no active `blocks` exist in either direction before releasing any field from `profile_private`.
5. **OTP Storage Rules:**
   - Prefer Supabase Auth built-in OTP where supported; if an app-level OTP challenge table is added in Phase 2, store **only HMAC-SHA256 hashes** (`code_hash`), `expires_at`, `attempt_count`, `resend_available_at`, and `consumed_at` — never plaintext OTPs in database rows or logs.
6. **Prevent Client Privilege Escalation:**
   - Revoke direct `UPDATE` on sensitive columns (`account_status`, `email_verified`, `phone_verified`, `profile_status`, `orders.status`, `payments.*`, `subscriptions.*`) for `authenticated` role; mutate those strictly via authenticated server-side API routes / `service_role` after verification.
7. **Default-Deny RLS Posture:**
   - Every table in `public` has `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;` with **zero** `anon` read policies on member tables.
   - `profile_private` grants **no** direct `SELECT` to other members, `support_agent` by default, or `anon`.

---

## 3. Automated Security & RLS Test Matrix (Mandatory Before Real Data)

Every item below will be automated against a local/dev PostgreSQL/Supabase instance in Phases 2–7:

- Unverified account cannot publish a profile.
- OTP enforces expiry, retry ceiling, and resend cooldown; never logged in plaintext.
- Family manager cannot edit without active adult approval and loses access immediately on revocation.
- Family manager cannot approve contact sharing unless `can_approve_contact_sharing = TRUE` was separately granted by the adult owner.
- Hidden, paused, draft, or suspended profiles never appear in discovery queries.
- Member A cannot read Member B's `profile_private` rows (phone, email, exact DOB, address).
- Anonymous visitor cannot query any member profile or private photo.
- Interest acceptance does **not** disclose contact details.
- Contact sharing releases **only** exact mutually approved fields and stops on revocation or block.
- Blocked users cannot send interests, request contact, or view restricted data.
- Forged or failed payments cannot activate a subscription; duplicate webhooks are idempotent via `UNIQUE(provider, provider_event_id)`.
- Expired subscriptions downgrade entitlements accurately.
- Matchmakers access **only** assigned `matchmaker_cases`.
- Support agents cannot read `profile_private` or `private_admin_notes` by default.
- Privileged admin actions write immutable rows to `audit_logs`.
- Account deletion follows approved retention rules.

---

## 4. Open Product Decisions to Confirm Before Production Migrations

- Single profile per account vs. multiple adult profiles per login?
- Exact list of limited/discoverable fields visible to registered Basic vs. Premium members?
- Photo reveal trigger: automatic after mutual interest vs. separate per-member photo consent?
- Final per-plan interest and contact-request allowances?
- Final INR pricing, GST registration, invoice numbering, and refund window after tax/legal advice?
- Chosen transactional email, SMS OTP, and WhatsApp Business providers?
- Data retention and account deletion grace period?
- In-platform messaging included in v1 or deferred?
