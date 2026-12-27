# SAANJH Lookup Field Mapping

Complete mapping of every existing SAANJH application field to its PostgreSQL column, control classification, Excel workbook lookup entry, gaps found, and action implemented.

---

## 1. Existing Application Fields Mapped to Centralized Lookups

| Existing Field | Database Column | Classification | Current Options (Before) | Excel Lookup | Missing Values | Action |
|---|---|---|---|---|---|---|
| Profile Created By / Managed By | `profiles.profile_created_by` | Single-select dropdown | 6 hardcoded values (`self`, `father`, `mother`, `brother`, `sister`, `relative`) | #1 Profile creator (12 values) | `son`, `daughter`, `spouse_partner`, `friend`, `guardian`, `other` | Widened DB CHECK + Zod + migrated to `profile_creator` lookup |
| Family Manager Relationship | `family_delegations.relationship` | Single-select dropdown | 5 hardcoded values (`father`, `mother`, `brother`, `sister`, `relative`) | #2 Creator relationship (13 values) | `son`, `daughter`, `grandparent`, `uncle_aunt`, `cousin`, `guardian`, `friend`, `other` | Widened Zod + migrated to `creator_relationship` lookup |
| Gender | `profiles.gender` | Admin-managed lookup (Single-select + Other) | Free-text `<input>` | #3 Gender (Configurable inclusive) | All standardized options | Seeded inclusive `gender` lookup + integrated searchable dropdown |
| Looking For / Seeking | `profiles.seeking` | Admin-managed lookup (Single-select + Other) | Free-text `<input>` | *Not in Excel (Missing Lookup #2)* | `Bride`, `Groom`, `Life partner / Companion`, `Remarriage partner`, `Open to discussion`, `Other` | Created `seeking` lookup + searchable dropdown preserving existing text |
| Marital Status | `profiles.marital_status` | Single-select dropdown | 5 hardcoded values | #4 Marital status (7 values) | `awaiting_divorce`, `other` | Widened DB CHECK + Zod + migrated to `marital_status` lookup |
| Religion | `profiles.religion` | Single-select dropdown | Hidden/combined free-text | #5 Religion (10 values) | Full workbook religion list | Seeded `religion` lookup + parent dropdown for Community |
| Community / Denomination | `profiles.community` | Dependent dropdown (Admin-managed) | Free-text `<input>` | #6 Community / denomination | Parent-child hierarchy under Religion + fallbacks | Seeded hierarchical `community_denomination` under `religion` |
| Sub-community / Sub-caste | `profiles.sub_community` | Dependent dropdown (Admin-managed) | State only (no input control) | #7 Caste / sub-caste | Parent-child hierarchy under Community + `No bar` | Seeded hierarchical `caste_subcaste` under `community_denomination` |
| Mother Tongue | `profiles.mother_tongue` | Single-select searchable dropdown | Free-text `<input>` | #8 Mother tongue / languages | ISO-639 coded Indian & global languages | Seeded `mother_tongue` (23 entries) + searchable dropdown |
| Country | `profiles.country` | Reference data (Single-select searchable) | Default `'India'` only | #9 Country (ISO 3166-1) | 195 ISO 3166-1 countries | Seeded full ISO 3166-1 `country` lookup |
| State / Province | `profiles.state` | Dependent dropdown (Reference data) | Free-text `<input>` | #10 State / province | All 36 Indian States/UTs + diaspora states/provinces | Seeded `state_province` parented to `country` |
| City / Town | `profiles.city` | Dependent dropdown + Other manual entry | Free-text `<input>` | #11 City / town | 160+ major Indian & international cities | Seeded `city_town` parented to `state_province` + manual Other |
| Education Level | `profiles.education_level` | Single-select searchable dropdown | Free-text `<input>` | #14 Education level (12 values) | All 12 workbook levels | Seeded `education_level` (+ `education_stream` & `degree_qualification` hierarchy in catalog) |
| Profession Category | `profiles.profession_category` | Admin-managed searchable dropdown | Free-text `<input>` | #20 Occupation (22 values) | Full occupation taxonomy | Seeded `occupation` lookup + searchable dropdown |
| Height | `profiles.height_cm` | Reference data (Single-select searchable) | Raw `<input type="number">` | *Not in Excel (Missing Lookup #1)* | Standard cm + ft/in ladder (`4'6"`–`7'0"`) | Seeded 77-step `height_cm` lookup storing numeric cm |
| Annual Income Range (Private) | `profile_private.income_private` | Admin-managed dropdown (Single-select + Other) | Free-text `<input>` | #21 Annual income range (INR) (10 bands) | Standardized INR bands + `Prefer not to say` | Seeded `annual_income_inr` + searchable dropdown |
| Preferred Countries | `profile_preferences.preferred_countries` | Multi-select dropdown + Wildcard | Comma-separated text | #9 Country + #36 Wildcard | Multi-select ISO countries + wildcards | Integrated `MultiSelectLookupControl` |
| Preferred States | `profile_preferences.preferred_states` | Dependent multi-select + Wildcard | Comma-separated text | #10 State + #36 Wildcard | Dependent states filtered by Preferred Countries | Integrated dependent `MultiSelectLookupControl` |
| Preferred Cities | `profile_preferences.preferred_cities` | Dependent multi-select + Wildcard + Other | Comma-separated text | #11 City + #36 Wildcard | Dependent cities filtered by Preferred States | Integrated dependent `MultiSelectLookupControl` |
| Preferred Marital Statuses | `profile_preferences.marital_statuses` | Multi-select chips | 5 hardcoded buttons | #4 Marital status | `awaiting_divorce`, `other` | Driven dynamically from `marital_status` |
| Preferred Religions | `profile_preferences.religion_preferences` | Multi-select dropdown + Wildcard | Comma-separated state | #5 Religion + #36 Wildcard | Full religion list + wildcards | Integrated `MultiSelectLookupControl` |
| Preferred Communities | `profile_preferences.community_preferences` | Dependent multi-select + Wildcard | Comma-separated state | #6 Community + #36 Wildcard | Dependent communities filtered by Preferred Religions | Integrated dependent `MultiSelectLookupControl` |
| Preferred Education | `profile_preferences.education_preferences` | Multi-select dropdown + Wildcard | Comma-separated state | #14 Education level + #36 Wildcard | All 12 education levels + wildcards | Integrated `MultiSelectLookupControl` |
| Preferred Profession | `profile_preferences.profession_preferences` | Multi-select dropdown + Wildcard | Comma-separated state | #20 Occupation + #36 Wildcard | Full occupation taxonomy + wildcards | Integrated `MultiSelectLookupControl` |
| Preferred Min / Max Height | `profile_preferences.height_min_cm`, `height_max_cm` | Reference data dropdown | State only | *Not in Excel (Missing Lookup #1)* | Standard cm + ft/in options | Integrated `height_cm` dropdowns |
| Children Preference | `profile_preferences.children_preference` | Single-select dropdown | State only | *Not in Excel (Missing Lookup #3)* | Standardized children preference options | Seeded `children_preference` lookup + dropdown |
| Photo Visibility | `profile_photos.visibility` | System-controlled status | 4 hardcoded `<option>`s | #37 Photo visibility | Centralized DB lookup | Seeded protected `photo_visibility` lookup |
| Profile Status | `profiles.profile_status` | System-controlled status | DB CHECK enum | #40 Profile status | Centralized protected catalog | Seeded protected `profile_status` lookup |
| Safety Report Category | `reports.category` | Static enum (System-protected) | 7 hardcoded `<option>`s | *Not in Excel (Missing Lookup #4)* | Centralized DB lookup | Seeded `report_category` + integrated in `DiscoveryWorkspace` |
| Block Reason Category | `blocks.reason_category` | Static enum (System-protected) | 5 hardcoded enum values | *Not in Excel (Missing Lookup #5)* | Centralized DB lookup | Seeded `block_reason` |
| Support Ticket Category | `support_tickets.category` | Admin-managed dropdown | 6 hardcoded `<option>`s | *Not in Excel (Missing Lookup #6)* | Centralized DB lookup | Seeded `support_ticket_category` + integrated in `SupportWorkspace` |
| Contact Enquiry Topic | `ContactComposer` (UI) | Admin-managed dropdown | 5 hardcoded `<option>`s | *Not in Excel (Missing Lookup #7)* | Centralized DB lookup | Seeded `contact_topic` + integrated in `ContactComposer` |
| Preferred Language | `user_accounts.preferred_language` | Reference data | Default `'en'` | *Not in Excel (Missing Lookup #8)* | ISO 639-1 language options | Seeded `preferred_language` |
| Display Name, Summary, Legal Name, Address, Email, Phone, Other Preferences | Various columns | Free-text field | Text / textarea | N/A | N/A | Intentionally retained as free-text |

---

## 2. Workbook Categories Populated in Centralized Catalog (No New Capture Fields Added)

Per Critical Restrictions #1–#3, the following Excel workbook categories are fully populated, searchable, and admin-managed in PostgreSQL (`public.lookup_categories` / `public.lookup_values`) so they are immediately ready whenever optional profile sections are enabled later, **without adding new profile or registration capture fields today**:

- #12 `citizenship`, #13 `residency_status`
- #15 `education_stream` (child of `education_level`), #16 `degree_qualification` (child of `education_stream`)
- #17 `employment_status`, #18 `employment_sector`, #19 `industry`
- #22 `family_type`, #23 `family_values`, #24 `parent_status`
- #25 `food_preference`, #26 `smoking_habit`, #27 `drinking_habit`, #28 `fitness_exercise`, #29 `hobbies_interests`, #30 `pets_preference`, #31 `travel_preference`, #32 `personality`
- #33 `manglik_status`, #34 `rashi`, #35 `nakshatra`
- #38 `profile_visibility`, #39 `verification_status`, #41 `subscription_plan`, #42 `currency`
