# SAANJH Matrimony — Production Deployment, UAT & Rollback Runbook (Phase 9)

> [!CAUTION]
> **Production Deployment Status: NOT YET DEPLOYED.**
> Per SAANJH security standards, production deployment is **not** complete until the business owner purchases the domain, configures DNS & SSL, provisions live separate `development` / `staging` / `production` Supabase projects, configures live OTP/Email and Razorpay credentials + webhooks, and passes all live RLS verification checks.

---

## 1. Environment Topology

| Environment | Hosting | Database & Storage | Payments | OTP / Email / SMS |
| :--- | :--- | :--- | :--- | :--- |
| **Development** | Local (`npm.cmd run dev`) | Local dev adapter or Dev Supabase | Razorpay Sandbox / Dev Adapter | Dev Adapter (never in prod) |
| **Staging** | Vercel Preview / Staging | Dedicated Staging Supabase | Razorpay Test Mode + Test Webhook | Sandbox / Whitelisted Recipients |
| **Production** | Vercel Production + Owner Domain (HTTPS) | Dedicated Prod Supabase (PITR Backups) | Razorpay Live + Live HMAC Webhook | DLT-Approved Indian SMS + SPF/DKIM Email |

---

## 2. Pre-Launch Security & Migration Checklist

1. **Apply All 7 Version-Controlled SQL Migrations in Exact Order:**
   - `202612180001_initial_schema.sql`
   - `202612180002_phase2_auth_onboarding.sql`
   - `202612180003_phase3_profiles_privacy_rls.sql`
   - `202612180004_phase4_discovery_interests_rls.sql`
   - `202612180005_phase5_mutual_consent_rls.sql`
   - `202612180006_phase6_commerce_rls.sql`
   - `202612180007_phase7_admin_matchmaker_rls.sql`
2. **Verify Live Supabase RLS & Storage Rules:**
   - Run automated authorization tests with separate test accounts (`member_a`, `member_b`, `family_manager`, `matchmaker`, `support_agent`, `moderator`, `super_admin`).
   - Confirm `profile-photos-original` and `profile-photos-blurred` buckets have `public = FALSE`.
3. **Configure Server-Only Secrets (Never in Client Bundles or Git):**
   - `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`, `SESSION_SECRET` (`>= 32` chars), `OTP_HMAC_SECRET` (`>= 32` chars), `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `AUDIT_IP_HASH_SALT`, `SENTRY_DSN`.
   - Verify `/api/health` returns `"productionReady": true` with all three boolean checks `true`.
4. **Legal, Brand & Commercial Sign-Off:**
   - Confirm final legal entity name, domain, trademark clearance, GST registration, final plan prices (`plans` table via Admin), commercial licensing of marketing imagery (`docs/IMAGE_ASSET_INVENTORY.md`), and Grievance Officer designation.

---

## 3. Backups, Monitoring & Error Alerting

- **Database Backups:** Enable Supabase automated daily backups + Point-in-Time Recovery (PITR); test restore to staging quarterly.
- **Observability:** Wire `SENTRY_DSN` and use `src/lib/observability/logger.ts` (`redactSensitiveMetadata`) so passwords, OTP codes, phone numbers, emails, and tokens are **never** written to logs or Sentry breadcrumbs.
- **Alerts:** Configure uptime checks on `/api/health`, spike alerts on HTTP `5xx` / `401` webhook signature failures, and daily checks on failed `webhook_events`.

---

## 4. Rollback & Staged Launch Procedure

1. **Staged Launch:**
   - Stage 1: Internal team UAT on staging (Chrome, Edge, Firefox, Safari, Android Chrome, iOS Safari, keyboard accessibility, slow 3G throttling).
   - Stage 2: Invite-only founding cohort (`BASIC` free registration & privacy verification).
   - Stage 3: Enable live Razorpay checkout for `PREMIUM_3M` and `ELITE_3M` after live ₹1 verification & refund test.
2. **Rollback Plan:**
   - **App Rollback:** Instantly promote previous verified Vercel production deployment via Vercel dashboard/CLI.
   - **Commerce Circuit Breaker:** Disable paid plans via Admin (`is_active = false`) without code deploy if gateway issues arise.
   - **Database Rollback:** Never drop tables blindly; apply forward-fix SQL migrations or execute tested PITR restore to staging before cutover.
