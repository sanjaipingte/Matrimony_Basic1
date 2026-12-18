# Phase 2 — Authentication, OTP & Onboarding Setup Guide

Phase 2 implements real server-side authentication, expiring/rate-limited hashed OTP verification, account recovery, versioned consent logging, save-and-resume individual onboarding, and adult-approved revocable family delegation.

---

## 1. Development Adapter vs. Production Fail-Closed Behavior

Because third-party credentials (Supabase project keys, SMS/Email OTP API keys) are not yet configured in `.env.local`, Phase 2 ships with a **clearly labelled Local Development Adapter**:

- **In local development (`NODE_ENV !== "production"`):**
  - Accounts, hashed passwords (`crypto.scrypt` + per-user salt), hashed OTP challenges (`HMAC-SHA256`), consent records, onboarding drafts, family delegations, and audit logs persist in `.saanjh-dev-store.json` (gitignored).
  - OTP delivery uses the **`[DEV ADAPTER]`** channel, which returns a development-only verification preview code in the API response so you can test the full cryptographic OTP verification, expiry, resend cooldown, and retry-limit behavior locally without paying for an SMS gateway.
  - Plaintext OTPs are **never** stored in `.saanjh-dev-store.json`, database tables, or server console logs.
- **In production (`NODE_ENV === "production"`):**
  - The development adapter is **disabled and fails closed** (`503 Service Unavailable`) if `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SESSION_SECRET`, `OTP_HMAC_SECRET`, or live OTP delivery credentials are absent.
  - Production **never** exposes OTP codes in API responses or fakes authentication.

---

## 2. Switching to Live Supabase + Production OTP Providers

1. Create separate Supabase projects for `development`, `staging`, and `production`.
2. Apply migrations in order:
   - `supabase/migrations/202612180001_initial_schema.sql`
   - `supabase/migrations/202612180002_phase2_auth_onboarding.sql`
3. Copy `.env.example` to `.env.local` and supply:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server-only)
   - `SESSION_SECRET` (minimum 32-byte random hex)
   - `OTP_HMAC_SECRET` (minimum 32-byte random hex)
   - `AUDIT_IP_HASH_SALT` (minimum 16-byte random hex)
   - `OTP_PROVIDER_MODE=provider` along with your chosen transactional Email (e.g., Resend / Postmark / SES) and Indian DLT-compliant SMS OTP provider keys (e.g., MSG91 / Twilio / AWS SNS).
4. Keep `.env.local` out of Git at all times.
