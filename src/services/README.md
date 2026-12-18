# SAANJH Reusable Service Layer (`src/services`)

This directory will house all domain business logic, authorization guards, and third-party provider adapters starting in Phase 2+, keeping rules cleanly separated from React UI components so both the Next.js web application and future Android/iOS mobile clients share identical behavior.

Planned modules:
- `auth/` — OTP challenge hashing, cooldowns, retry limits, adult eligibility & consent capture
- `profiles/` — Searchable vs. private profile splits, profile completion calculation, private photo signed URLs
- `delegation/` — Family manager invitations, adult owner approval, granular permission checks & revocation
- `discovery/` — Server-side filtered discovery, preference recommendations, shortlists & block exclusions
- `consent/` — Mutual contact-sharing request lifecycle, exact-field release & revocation ledger
- `commerce/` — Plan entitlement resolution, gateway order creation & idempotent webhook verification
- `matchmaking/` — Assigned case workflows & least-privilege matchmaker notes
- `notifications/` — Privacy-safe email/SMS/opt-in WhatsApp dispatch adapters
