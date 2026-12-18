# SAANJH Matrimony — Native Mobile Apps & Store Compliance Guide (Phase 10)

## 1. Shared Backend Architecture (Zero Duplicated Rules)

The native Android & iOS workspace (`mobile/`) reuses the exact same Next.js/Supabase backend APIs without duplicating privacy, entitlement, or consent logic:
- **Authentication:** `POST /api/mobile/auth/login` issues a revocable HMAC-signed Bearer token (`getAuthenticatedSessionFromRequest` in `src/services/auth/session.ts`), stored strictly in **iOS Keychain / Android Keystore** via `expo-secure-store` (never plain AsyncStorage).
- **Shared Client:** `mobile/src/api/saanjhClient.ts` wraps `/api/discovery`, `/api/interests`, `/api/consent/contact-requests`, `/api/commerce/billing`, and `/api/profiles/*`.
- **Privacy on Device:** Lock-screen push notifications use `sanitizeSafeNotificationText` so private contact info never appears on device lock screens; signed private photo URLs expire in 60 seconds and are never written to shared gallery storage.

---

## 2. Google Play & Apple App Store Compliance Checklist

1. **Age Rating:** `18+` / Mature (Matrimony / Adult Matchmaking). Confirm adult eligibility gate in app onboarding matches web (`18+`).
2. **In-App Account Deletion (Mandatory for Both Stores):** Expose `/api/profiles/me/deletion` directly inside mobile Account Settings so users can schedule account deletion in-app with the documented 30-day retention rule.
3. **User-Generated Content Safety (Mandatory):** Keep Block (`/api/safety/blocks`) and Report (`/api/safety/reports`) visible on every profile card and interest screen, plus link to Community Guidelines and Grievance Support.
4. **In-App Purchases vs. Web Billing:** Review current Apple App Store (IAP) and Google Play Billing policies with counsel before launching paid in-app subscription upgrades on iOS/Android; keep Assisted Matchmaking (real-world human service) clearly distinguished from purely digital entitlements.
5. **Privacy Nutrition Labels & Play Data Safety:** Disclose email, phone, DOB (private), optional photos, and safety reports accurately; declare **no Aadhaar / government ID collected by default** and no third-party ad tracking.

---

## 3. Mobile QA Matrix (Before Store Submission)

- **Devices:** Recent iOS Safari / native iOS (iPhone SE + Pro Max), Android Chrome / native Android (mid-range + tablet).
- **Accessibility:** Dynamic Type / large font scaling (senior-friendly), VoiceOver & TalkBack focus order, `>= 44x44 pt` touch targets.
- **Network Resilience:** Offline banner, slow 3G retry states, expired 60-second signed photo URL auto-refresh, and clean logout token wipe from Keychain/Keystore.
