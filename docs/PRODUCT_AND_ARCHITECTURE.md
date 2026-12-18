# SAANJH Matrimony — Product Plan & Technical Architecture

## 1. Brand & Product Positioning

- **Brand:** SAANJH Matrimony *(working business name: Saanjh Matchmaking Services — not claimed as legally registered or trademarked)*
- **Tagline:** *Every Connection Deserves a Beautiful Beginning.*
- **Promise:** *Your profile. Your privacy. Your decision.*
- **Audience:** All eligible adults (18+), inclusive of first marriage and remarriage, across younger, middle-aged, and senior adult life stages.
- **Operating Model:** Hybrid matchmaking combining:
  1. **Free Self-Service (`SAANJH Basic`)** — Free profile creation, OTP channel check, limited discovery, limited interests.
  2. **Paid Self-Service (`SAANJH Premium`, illustrative ₹1,999 / 3 months)** — Advanced discovery, higher interest allowance, expanded profile visibility after mutual acceptance, priority support.
  3. **Paid Assisted Matchmaking (`SAANJH Elite`, illustrative ₹4,999 / 3 months)** — Everything in Premium plus a dedicated human matchmaker, curated recommendations, and assisted introductions.
  - *All pricing, durations, and feature limits are database-configurable without code edits and remain illustrative pending final business, GST, and legal review.*

---

## 2. Core Privacy & Consent Architecture

1. **Public vs. Private Data Split:**
   - Searchable profile metadata (`profiles`) is strictly separated from restricted personal/contact data (`profile_private`).
   - Exact date of birth is never exposed to other members; only calculated age is shown.
2. **Photo Privacy:**
   - Member photos are stored in private buckets (never in `public/` or Git).
   - Blurred/teaser previews are default; full photo access requires server-authorized short-lived signed URLs following member privacy settings and mutual consent.
3. **Separate Mutual Contact-Sharing Consent:**
   - Interest acceptance establishes mutual interest only — it never releases phone numbers or email addresses.
   - Contact exchange requires an explicit `contact_share_requests` approval specifying exact fields (`phone`, `email`, etc.), recorded in `consent_records`, and revocable at any time.
4. **Family Manager Delegation:**
   - Family managers sign in with their own separate `auth.users` account.
   - Adult profile owners must explicitly approve delegation with granular permissions (`can_edit_basic_profile`, `can_manage_preferences`, `can_upload_photos`, `can_send_interests`, and separately `can_approve_contact_sharing` defaulting to `FALSE`).
   - Revocation takes effect immediately and is audited.
5. **Data Minimization:**
   - Do not collect Aadhaar or high-risk identity documents by default.
   - OTP proves control of an email/phone channel only, not identity verification.

---

## 3. Application & Folder Architecture (Web, PWA & Future Mobile Ready)

Business rules are kept out of UI components so future Android/iOS apps (Phase 10) can consume the same server APIs and domain services without duplicating authorization or entitlement logic.

```text
├── docs/                           # Product, architecture, asset inventory & DB docs
├── public/
│   └── images/                     # Approved marketing images ONLY (never member media)
├── supabase/
│   └── migrations/                 # Version-controlled SQL migrations (schema, RLS, storage)
├── src/
│   ├── app/                        # Next.js App Router pages, SEO (sitemap/robots/manifest), API routes (Phase 2+)
│   ├── components/
│   │   ├── layout/                 # Accessible Header, MobileNav, Footer, SkipLink
│   │   ├── ui/                     # Reusable buttons, cards, badges, EditorialImage, FAQ accordion
│   │   └── sections/               # Page sections (Hero, TrustPillars, PlanComparison, ContactComposer)
│   ├── config/                     # Typed, centralized brand/contact/nav/plan/FAQ configuration
│   ├── lib/                        # Pure helpers, formatters, validators, shared domain types
│   └── services/                   # Reusable service layer (Phase 2+: auth, profiles, consent, payments, adapters)
└── tests/                          # Automated Vitest test suites (unit, UI, guardrail, RLS in Phase 2+)
```

---

## 4. Environments & DevOps Strategy

- **Three Isolated Environments:** `development` (local + dev Supabase), `staging` (preview Vercel + staging Supabase + Razorpay test mode), and `production` (owner-purchased domain, HTTPS, live Supabase with backups, live Razorpay + verified webhooks, production OTP/email, Sentry/monitoring).
- **Development Adapters:** Whenever third-party provider credentials (OTP, email, SMS, WhatsApp, payment gateway) are absent in local dev, clearly labeled development adapters will log/simulate safely in development only and **fail closed** in production.
- **No Premature Launch Claims:** Production deployment is not marked complete until domain, DNS, SSL, provider accounts, RLS tests, backups, and rollback drills are verified.

---

## 5. Phased Delivery Roadmap

- **Phase 0 (Complete):** Workspace inspection, image inventory, Next.js + TypeScript scaffold, docs, `.env.example`, `.gitignore`, database migration plan & starter SQL.
- **Phase 1 (Complete — Pending Review):** Responsive, accessible, premium SAANJH public website across all 14 routes with approved marketing imagery, SEO, and automated guardrail tests.
- **Phase 2:** Authentication, OTP (rate-limited, expiring, hashed), adult eligibility confirmation, consent capture, individual & family onboarding.
- **Phase 3:** Profile wizard, private/public separation, private photo storage & signed URLs, RLS policies & automated security tests.
- **Phase 4:** Server-side discovery/search/filters, preference recommendations, shortlist, interest lifecycle, block/report.
- **Phase 5:** Mutual contact-sharing consent, exact-field release, photo consent, consent ledger, revocation & security tests.
- **Phase 6:** Configurable plans from DB, Razorpay sandbox checkout, idempotent webhooks, subscriptions, receipts, expiry & refund workflows.
- **Phase 7:** Admin RBAC + MFA, moderation queues, support workspace (least-privilege), matchmaker assigned-case workspace, CMS & audit logs.
- **Phase 8:** Privacy-safe email/SMS/opt-in WhatsApp notifications, PWA installability & Core Web Vitals tuning.
- **Phase 9:** Full UAT, security & RLS penetration checks, accessibility audit, backups, monitoring & staged launch.
- **Phase 10:** Native Android/iOS mobile clients reusing the shared backend API layer.
