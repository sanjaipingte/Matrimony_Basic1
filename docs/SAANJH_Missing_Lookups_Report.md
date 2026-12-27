# SAANJH Missing Lookups Report

This report documents every existing data-capture field discovered during the SAANJH application audit that required predefined lookup values **beyond** the 42 entries in `Matrimony_Website_Concise_Profile_and_Lookups2.xlsx`.

> **Strict Compliance Note:** Only fields that **already existed** in SAANJH were included. Fields such as Body Type, Complexion, Blood Group, and Disability do **not** exist in SAANJH's schema and were intentionally **not** added.

---

## Discovered Missing Lookups (8 Categories Implemented)

### 1. Height (`height_cm`)
- **Existing Application Fields:** `public.profiles.height_cm`, `public.profile_preferences.height_min_cm`, `public.profile_preferences.height_max_cm`
- **Lookup Structure:** Reference data (`lookup_code` = integer cm string `"137"`..`"213"`, `display_value` = `"4'6\" (137 cm)"` .. `"7'0\" (213 cm)"`, `metadata` = `{ cm, feet, inches }`).
- **Count Populated:** 77 entries (`137 cm` to `213 cm`).
- **Authoritative Source:** Standard ISO metric centimetre-to-imperial feet/inches conversion (`1 inch = 2.54 cm`).
- **Integration:** Integrated into `ProfileWizard.tsx` (Searchable Profile `Height` + Partner Preferences `Minimum Height` & `Maximum Height`), saving numeric centimetres directly into existing `SMALLINT` columns.

### 2. Seeking / Looking For (`seeking`)
- **Existing Application Field:** `public.profiles.seeking` (used in `OnboardingWorkspace.tsx` & `ProfileWizard.tsx`)
- **Lookup Structure:** Admin-managed single-select with manual `Other` support so existing custom strings (such as `"Thoughtful, values-aligned life partner for me"`) remain 100% preserved.
- **Values Populated:** `Bride`, `Groom`, `Life partner / Companion`, `Remarriage partner`, `Open to discussion`, `Other`.
- **Source:** SAANJH inclusive matrimony product domain specification.

### 3. Children Preference (`children_preference`)
- **Existing Application Field:** `public.profile_preferences.children_preference` (in `ProfileWizard.tsx` & `profilePreferencesSchema`)
- **Lookup Structure:** Single-select dropdown.
- **Values Populated:** `Open to having children`, `Prefer not to have children`, `Comfortable if partner has children`, `Have children, not seeking more`, `Open to discussion`, `No preference`, `Prefer not to say`.
- **Source:** Standard inclusive matrimony & remarriage preference taxonomy.

### 4. Safety Report Category (`report_category`)
- **Existing Application Field:** `public.reports.category` (`DiscoveryWorkspace.tsx`, `reportProfileSchema`)
- **Lookup Structure:** System-protected static enum (`is_system = true`).
- **Values Populated:** `harassment_or_abuse`, `fake_or_impersonation`, `financial_solicitation`, `privacy_violation`, `inappropriate_content`, `underage_concern`, `other`.
- **Source:** SAANJH Trust & Safety Moderation Taxonomy (`src/lib/validation/discovery.ts`).

### 5. Block Reason Category (`block_reason`)
- **Existing Application Field:** `public.blocks.reason_category` (`blockProfileSchema`)
- **Lookup Structure:** System-protected static enum (`is_system = true`).
- **Values Populated:** `not_interested`, `uncomfortable_behavior`, `suspected_fake`, `harassment`, `other`.
- **Source:** SAANJH Member Safety Taxonomy (`src/lib/validation/discovery.ts`).

### 6. Support Ticket Category (`support_ticket_category`)
- **Existing Application Field:** `public.support_tickets.category` (`SupportWorkspace.tsx`)
- **Lookup Structure:** Admin-managed single-select dropdown.
- **Values Populated:** `account_help`, `privacy_question`, `billing_and_refund`, `assisted_matchmaking`, `safety_escalation`, `technical_issue`.
- **Source:** SAANJH Operations & Support Desk Taxonomy.

### 7. Contact Enquiry Topic (`contact_topic`)
- **Existing Application Field:** `ContactComposer.tsx` Topic selector on `/contact`
- **Lookup Structure:** Admin-managed single-select dropdown.
- **Values Populated:** `General Enquiry`, `Early Registration Interest`, `Assisted Matchmaking Consultation`, `Family Manager Delegation Question`, `Privacy, Safety or Grievance`.
- **Source:** SAANJH Public Support Desk Configuration.

### 8. Preferred Interface Language (`preferred_language`)
- **Existing Application Field:** `public.user_accounts.preferred_language`
- **Lookup Structure:** Reference data with ISO 639-1 codes (`en`, `mr`, `hi`, `gu`).
- **Source:** ISO 639-1 Language Standard aligned with SAANJH regional rollout.
