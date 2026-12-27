import type { LookupType } from "@/types/database";

export interface SeedLookupCategory {
  categoryCode: string;
  categoryName: string;
  description: string;
  lookupType: LookupType;
  parentCategoryCode: string | null;
  isSystem: boolean;
  allowCustomOther: boolean;
  sourceReference: string;
  displayOrder: number;
}

export interface SeedLookupValue {
  categoryCode: string;
  lookupCode: string;
  displayValue: string;
  parentCategoryCode?: string | null;
  parentLookupCode?: string | null;
  displayOrder: number;
  isSystem?: boolean;
  metadata?: Record<string, unknown>;
}

/**
 * 50 Centralized Lookup Categories:
 * - All 42 entries from `Matrimony_Website_Concise_Profile_and_Lookups2.xlsx`
 * - 8 discovered missing lookups for existing SAANJH application fields
 */
export const SEED_LOOKUP_CATEGORIES: SeedLookupCategory[] = [
  // --- 42 Excel Workbook Entries ---
  {
    categoryCode: "profile_creator",
    categoryName: "Profile Creator",
    description: "Who created or manages the member profile.",
    lookupType: "single_select",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: true,
    sourceReference: "Excel Workbook #1 (Profile creator)",
    displayOrder: 1,
  },
  {
    categoryCode: "creator_relationship",
    categoryName: "Creator / Family Manager Relationship",
    description: "Relationship of a creator or family manager to the adult profile owner.",
    lookupType: "single_select",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: true,
    sourceReference: "Excel Workbook #2 (Creator relationship)",
    displayOrder: 2,
  },
  {
    categoryCode: "gender",
    categoryName: "Gender",
    description: "Inclusive configurable gender options for member profiles.",
    lookupType: "admin_managed",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: true,
    sourceReference: "Excel Workbook #3 (Gender)",
    displayOrder: 3,
  },
  {
    categoryCode: "marital_status",
    categoryName: "Marital Status",
    description: "Current marital status of the member.",
    lookupType: "single_select",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: true,
    sourceReference: "Excel Workbook #4 (Marital status)",
    displayOrder: 4,
  },
  {
    categoryCode: "religion",
    categoryName: "Religion",
    description: "Optional religious identity or faith preference.",
    lookupType: "single_select",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: true,
    sourceReference: "Excel Workbook #5 (Religion)",
    displayOrder: 5,
  },
  {
    categoryCode: "community_denomination",
    categoryName: "Community / Denomination",
    description: "Admin-managed regional community or denomination (child of Religion).",
    lookupType: "dependent",
    parentCategoryCode: "religion",
    isSystem: false,
    allowCustomOther: true,
    sourceReference: "Excel Workbook #6 (Community / denomination)",
    displayOrder: 6,
  },
  {
    categoryCode: "caste_subcaste",
    categoryName: "Caste / Sub-caste",
    description: "Optional admin-managed sub-community or sub-caste (child of Community).",
    lookupType: "dependent",
    parentCategoryCode: "community_denomination",
    isSystem: false,
    allowCustomOther: true,
    sourceReference: "Excel Workbook #7 (Caste / sub-caste)",
    displayOrder: 7,
  },
  {
    categoryCode: "mother_tongue",
    categoryName: "Mother Tongue / Languages",
    description: "ISO-639 coded Indian and global languages spoken by members.",
    lookupType: "single_select",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: true,
    sourceReference: "Excel Workbook #8 (Mother tongue / languages) + ISO 639",
    displayOrder: 8,
  },
  {
    categoryCode: "country",
    categoryName: "Country",
    description: "Complete ISO 3166-1 country reference list.",
    lookupType: "reference_data",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: false,
    sourceReference: "Excel Workbook #9 (Country) + ISO 3166-1",
    displayOrder: 9,
  },
  {
    categoryCode: "state_province",
    categoryName: "State / Province",
    description: "Administrative states, union territories, and provinces (child of Country).",
    lookupType: "dependent",
    parentCategoryCode: "country",
    isSystem: false,
    allowCustomOther: true,
    sourceReference: "Excel Workbook #10 (State / province) + ISO 3166-2",
    displayOrder: 10,
  },
  {
    categoryCode: "city_town",
    categoryName: "City / Town",
    description: "Cities and towns dependent on State / Province (with manual Other entry).",
    lookupType: "dependent",
    parentCategoryCode: "state_province",
    isSystem: false,
    allowCustomOther: true,
    sourceReference: "Excel Workbook #11 (City / town) + Indian Census / UN-LOCODE",
    displayOrder: 11,
  },
  {
    categoryCode: "citizenship",
    categoryName: "Citizenship",
    description: "Country citizenship reference plus Stateless and Prefer not to say.",
    lookupType: "reference_data",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: false,
    sourceReference: "Excel Workbook #12 (Citizenship) + ISO 3166-1",
    displayOrder: 12,
  },
  {
    categoryCode: "residency_status",
    categoryName: "Residency Status",
    description: "Immigration or residency classification where applicable.",
    lookupType: "single_select",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: true,
    sourceReference: "Excel Workbook #13 (Residency status)",
    displayOrder: 13,
  },
  {
    categoryCode: "education_level",
    categoryName: "Education Level",
    description: "Highest formal education level attained.",
    lookupType: "single_select",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: true,
    sourceReference: "Excel Workbook #14 (Education level)",
    displayOrder: 14,
  },
  {
    categoryCode: "education_stream",
    categoryName: "Education Stream",
    description: "Academic discipline or stream (child of Education Level).",
    lookupType: "dependent",
    parentCategoryCode: "education_level",
    isSystem: false,
    allowCustomOther: true,
    sourceReference: "Excel Workbook #15 (Education stream)",
    displayOrder: 15,
  },
  {
    categoryCode: "degree_qualification",
    categoryName: "Degree / Qualification",
    description: "Specific degree or qualification (child of Education Stream).",
    lookupType: "dependent",
    parentCategoryCode: "education_stream",
    isSystem: false,
    allowCustomOther: true,
    sourceReference: "Excel Workbook #16 (Degree / qualification)",
    displayOrder: 16,
  },
  {
    categoryCode: "employment_status",
    categoryName: "Employment Status",
    description: "Inclusive current working or life-stage status.",
    lookupType: "single_select",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: true,
    sourceReference: "Excel Workbook #17 (Employment status)",
    displayOrder: 17,
  },
  {
    categoryCode: "employment_sector",
    categoryName: "Employment Sector",
    description: "Organizational sector (Government, Private, NGO, Family business, etc.).",
    lookupType: "single_select",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: true,
    sourceReference: "Excel Workbook #18 (Employment sector)",
    displayOrder: 18,
  },
  {
    categoryCode: "industry",
    categoryName: "Industry",
    description: "Admin-managed economic industry classification.",
    lookupType: "admin_managed",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: true,
    sourceReference: "Excel Workbook #19 (Industry)",
    displayOrder: 19,
  },
  {
    categoryCode: "occupation",
    categoryName: "Occupation / Profession Category",
    description: "Admin-managed occupation taxonomy used for profession categories.",
    lookupType: "admin_managed",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: true,
    sourceReference: "Excel Workbook #20 (Occupation)",
    displayOrder: 20,
  },
  {
    categoryCode: "annual_income_inr",
    categoryName: "Annual Income Range (INR)",
    description: "Configurable INR annual income bands for private vault.",
    lookupType: "admin_managed",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: true,
    sourceReference: "Excel Workbook #21 (Annual income range INR)",
    displayOrder: 21,
  },
  {
    categoryCode: "family_type",
    categoryName: "Family Type",
    description: "Household structure (Nuclear, Joint, Extended, etc.).",
    lookupType: "single_select",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: true,
    sourceReference: "Excel Workbook #22 (Family type)",
    displayOrder: 22,
  },
  {
    categoryCode: "family_values",
    categoryName: "Family Values",
    description: "Self-described family outlook (Traditional, Moderate, Liberal, etc.).",
    lookupType: "single_select",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: true,
    sourceReference: "Excel Workbook #23 (Family values)",
    displayOrder: 23,
  },
  {
    categoryCode: "parent_status",
    categoryName: "Parent Status",
    description: "Parent employment or status classification.",
    lookupType: "single_select",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: true,
    sourceReference: "Excel Workbook #24 (Parent status)",
    displayOrder: 24,
  },
  {
    categoryCode: "food_preference",
    categoryName: "Food Preference",
    description: "Dietary preference options.",
    lookupType: "single_select",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: true,
    sourceReference: "Excel Workbook #25 (Food preference)",
    displayOrder: 25,
  },
  {
    categoryCode: "smoking_habit",
    categoryName: "Smoking Habit",
    description: "Non-judgemental smoking frequency classification.",
    lookupType: "single_select",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: false,
    sourceReference: "Excel Workbook #26 (Smoking habit)",
    displayOrder: 26,
  },
  {
    categoryCode: "drinking_habit",
    categoryName: "Drinking Habit",
    description: "Non-judgemental alcohol consumption classification.",
    lookupType: "single_select",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: false,
    sourceReference: "Excel Workbook #27 (Drinking habit)",
    displayOrder: 27,
  },
  {
    categoryCode: "fitness_exercise",
    categoryName: "Fitness / Exercise",
    description: "Optional exercise frequency options.",
    lookupType: "single_select",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: false,
    sourceReference: "Excel Workbook #28 (Fitness / exercise)",
    displayOrder: 28,
  },
  {
    categoryCode: "hobbies_interests",
    categoryName: "Hobbies / Interests",
    description: "Multi-select personal hobbies and interests.",
    lookupType: "multi_select",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: true,
    sourceReference: "Excel Workbook #29 (Hobbies / interests)",
    displayOrder: 29,
  },
  {
    categoryCode: "pets_preference",
    categoryName: "Pets Preference",
    description: "Optional comfort and preference regarding pets.",
    lookupType: "single_select",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: false,
    sourceReference: "Excel Workbook #30 (Pets preference)",
    displayOrder: 30,
  },
  {
    categoryCode: "travel_preference",
    categoryName: "Travel Preference",
    description: "Optional travel lifestyle preference.",
    lookupType: "single_select",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: false,
    sourceReference: "Excel Workbook #31 (Travel preference)",
    displayOrder: 31,
  },
  {
    categoryCode: "personality",
    categoryName: "Personality",
    description: "Optional self-described social personality prompt.",
    lookupType: "single_select",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: true,
    sourceReference: "Excel Workbook #32 (Personality)",
    displayOrder: 32,
  },
  {
    categoryCode: "manglik_status",
    categoryName: "Manglik Status",
    description: "Optional astrology Manglik classification.",
    lookupType: "single_select",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: false,
    sourceReference: "Excel Workbook #33 (Manglik status)",
    displayOrder: 33,
  },
  {
    categoryCode: "rashi",
    categoryName: "Rashi (Vedic Moon Sign)",
    description: "Standard 12 Vedic Rashis plus Don't know.",
    lookupType: "single_select",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: false,
    sourceReference: "Excel Workbook #34 (Rashi)",
    displayOrder: 34,
  },
  {
    categoryCode: "nakshatra",
    categoryName: "Nakshatra (Vedic Lunar Mansion)",
    description: "Standard 27 Vedic Nakshatras plus Don't know.",
    lookupType: "single_select",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: false,
    sourceReference: "Excel Workbook #35 (Nakshatra)",
    displayOrder: 35,
  },
  {
    categoryCode: "preference_wildcard",
    categoryName: "Preference Wildcard",
    description: "Explicit wildcard options for partner preferences (distinct from blank).",
    lookupType: "single_select",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: false,
    sourceReference: "Excel Workbook #36 (Preference wildcard)",
    displayOrder: 36,
  },
  {
    categoryCode: "photo_visibility",
    categoryName: "Photo Visibility",
    description: "Privacy-protective photo visibility settings (aligned with SAANJH photo vault).",
    lookupType: "system_status",
    parentCategoryCode: null,
    isSystem: true,
    allowCustomOther: false,
    sourceReference: "Excel Workbook #37 (Photo visibility) + SAANJH privacy model",
    displayOrder: 37,
  },
  {
    categoryCode: "profile_visibility",
    categoryName: "Profile Visibility",
    description: "Profile discoverability visibility options.",
    lookupType: "system_status",
    parentCategoryCode: null,
    isSystem: true,
    allowCustomOther: false,
    sourceReference: "Excel Workbook #38 (Profile visibility)",
    displayOrder: 38,
  },
  {
    categoryCode: "verification_status",
    categoryName: "Verification Status",
    description: "System-controlled channel/account verification lifecycle statuses.",
    lookupType: "system_status",
    parentCategoryCode: null,
    isSystem: true,
    allowCustomOther: false,
    sourceReference: "Excel Workbook #39 (Verification status)",
    displayOrder: 39,
  },
  {
    categoryCode: "profile_status",
    categoryName: "Profile Status",
    description: "System-controlled profile lifecycle statuses.",
    lookupType: "system_status",
    parentCategoryCode: null,
    isSystem: true,
    allowCustomOther: false,
    sourceReference: "Excel Workbook #40 (Profile status) + SAANJH lifecycle",
    displayOrder: 40,
  },
  {
    categoryCode: "subscription_plan",
    categoryName: "Subscription Plan",
    description: "Admin-managed commercial membership tier labels.",
    lookupType: "admin_managed",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: true,
    sourceReference: "Excel Workbook #41 (Subscription plan) + public.plans",
    displayOrder: 41,
  },
  {
    categoryCode: "currency",
    categoryName: "Currency",
    description: "ISO 4217 currency reference codes.",
    lookupType: "reference_data",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: true,
    sourceReference: "Excel Workbook #42 (Currency) + ISO 4217",
    displayOrder: 42,
  },

  // --- 8 Discovered Missing SAANJH Application Lookups (Existing Fields Only) ---
  {
    categoryCode: "height_cm",
    categoryName: "Height (cm & ft/in)",
    description: "Standard metric centimetre & imperial feet/inches ladder for existing height_cm / height_min_cm / height_max_cm fields.",
    lookupType: "reference_data",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: false,
    sourceReference: "SAANJH Audit Missing Lookup #1 (ISO metric + ft/in conversion)",
    displayOrder: 43,
  },
  {
    categoryCode: "seeking",
    categoryName: "Seeking / Looking For",
    description: "Standardized partner-seeking options for existing profiles.seeking field.",
    lookupType: "admin_managed",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: true,
    sourceReference: "SAANJH Audit Missing Lookup #2 (profiles.seeking)",
    displayOrder: 44,
  },
  {
    categoryCode: "children_preference",
    categoryName: "Children Preference",
    description: "Standardized options for existing profile_preferences.children_preference field.",
    lookupType: "single_select",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: false,
    sourceReference: "SAANJH Audit Missing Lookup #3 (profile_preferences.children_preference)",
    displayOrder: 45,
  },
  {
    categoryCode: "report_category",
    categoryName: "Safety Report Category",
    description: "Safety moderation categories for existing reports.category field.",
    lookupType: "static_enum",
    parentCategoryCode: null,
    isSystem: true,
    allowCustomOther: true,
    sourceReference: "SAANJH Audit Missing Lookup #4 (reports.category)",
    displayOrder: 46,
  },
  {
    categoryCode: "block_reason",
    categoryName: "Block Reason Category",
    description: "Reason categories for existing blocks.reason_category field.",
    lookupType: "static_enum",
    parentCategoryCode: null,
    isSystem: true,
    allowCustomOther: true,
    sourceReference: "SAANJH Audit Missing Lookup #5 (blocks.reason_category)",
    displayOrder: 47,
  },
  {
    categoryCode: "support_ticket_category",
    categoryName: "Support Ticket Category",
    description: "Support desk categories for existing support_tickets.category field.",
    lookupType: "admin_managed",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: false,
    sourceReference: "SAANJH Audit Missing Lookup #6 (support_tickets.category)",
    displayOrder: 48,
  },
  {
    categoryCode: "contact_topic",
    categoryName: "Contact Enquiry Topic",
    description: "Pre-filled enquiry topics for existing ContactComposer dropdown.",
    lookupType: "admin_managed",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: false,
    sourceReference: "SAANJH Audit Missing Lookup #7 (ContactComposer topic)",
    displayOrder: 49,
  },
  {
    categoryCode: "preferred_language",
    categoryName: "Preferred Interface Language",
    description: "ISO 639-1 interface language codes for existing user_accounts.preferred_language column.",
    lookupType: "reference_data",
    parentCategoryCode: null,
    isSystem: false,
    allowCustomOther: false,
    sourceReference: "SAANJH Audit Missing Lookup #8 (user_accounts.preferred_language + ISO 639-1)",
    displayOrder: 50,
  },
];

// Complete ISO 3166-1 Country Reference Dataset (India + key diaspora first, then full A-Z ISO list)
const ISO_COUNTRIES: Array<[string, string]> = [
  ["IN", "India"],
  ["US", "United States"],
  ["GB", "United Kingdom"],
  ["CA", "Canada"],
  ["AU", "Australia"],
  ["AE", "United Arab Emirates"],
  ["SG", "Singapore"],
  ["DE", "Germany"],
  ["NZ", "New Zealand"],
  ["IE", "Ireland"],
  ["NL", "Netherlands"],
  ["FR", "France"],
  ["CH", "Switzerland"],
  ["JP", "Japan"],
  ["MY", "Malaysia"],
  ["QA", "Qatar"],
  ["SA", "Saudi Arabia"],
  ["OM", "Oman"],
  ["KW", "Kuwait"],
  ["BH", "Bahrain"],
  ["AF", "Afghanistan"],
  ["AL", "Albania"],
  ["DZ", "Algeria"],
  ["AD", "Andorra"],
  ["AO", "Angola"],
  ["AG", "Antigua and Barbuda"],
  ["AR", "Argentina"],
  ["AM", "Armenia"],
  ["AT", "Austria"],
  ["AZ", "Azerbaijan"],
  ["BS", "Bahamas"],
  ["BD", "Bangladesh"],
  ["BB", "Barbados"],
  ["BY", "Belarus"],
  ["BE", "Belgium"],
  ["BZ", "Belize"],
  ["BJ", "Benin"],
  ["BT", "Bhutan"],
  ["BO", "Bolivia"],
  ["BA", "Bosnia and Herzegovina"],
  ["BW", "Botswana"],
  ["BR", "Brazil"],
  ["BN", "Brunei"],
  ["BG", "Bulgaria"],
  ["BF", "Burkina Faso"],
  ["BI", "Burundi"],
  ["CV", "Cabo Verde"],
  ["KH", "Cambodia"],
  ["CM", "Cameroon"],
  ["CF", "Central African Republic"],
  ["TD", "Chad"],
  ["CL", "Chile"],
  ["CN", "China"],
  ["CO", "Colombia"],
  ["KM", "Comoros"],
  ["CG", "Congo"],
  ["CD", "Congo (Democratic Republic)"],
  ["CR", "Costa Rica"],
  ["CI", "Côte d'Ivoire"],
  ["HR", "Croatia"],
  ["CU", "Cuba"],
  ["CY", "Cyprus"],
  ["CZ", "Czechia"],
  ["DK", "Denmark"],
  ["DJ", "Djibouti"],
  ["DM", "Dominica"],
  ["DO", "Dominican Republic"],
  ["EC", "Ecuador"],
  ["EG", "Egypt"],
  ["SV", "El Salvador"],
  ["GQ", "Equatorial Guinea"],
  ["ER", "Eritrea"],
  ["EE", "Estonia"],
  ["SZ", "Eswatini"],
  ["ET", "Ethiopia"],
  ["FJ", "Fiji"],
  ["FI", "Finland"],
  ["GA", "Gabon"],
  ["GM", "Gambia"],
  ["GE", "Georgia"],
  ["GH", "Ghana"],
  ["GR", "Greece"],
  ["GD", "Grenada"],
  ["GT", "Guatemala"],
  ["GN", "Guinea"],
  ["GW", "Guinea-Bissau"],
  ["GY", "Guyana"],
  ["HT", "Haiti"],
  ["HN", "Honduras"],
  ["HU", "Hungary"],
  ["IS", "Iceland"],
  ["ID", "Indonesia"],
  ["IR", "Iran"],
  ["IQ", "Iraq"],
  ["IL", "Israel"],
  ["IT", "Italy"],
  ["JM", "Jamaica"],
  ["JO", "Jordan"],
  ["KZ", "Kazakhstan"],
  ["KE", "Kenya"],
  ["KI", "Kiribati"],
  ["KP", "Korea (North)"],
  ["KR", "Korea (South)"],
  ["KG", "Kyrgyzstan"],
  ["LA", "Laos"],
  ["LV", "Latvia"],
  ["LB", "Lebanon"],
  ["LS", "Lesotho"],
  ["LR", "Liberia"],
  ["LY", "Libya"],
  ["LI", "Liechtenstein"],
  ["LT", "Lithuania"],
  ["LU", "Luxembourg"],
  ["MG", "Madagascar"],
  ["MW", "Malawi"],
  ["MV", "Maldives"],
  ["ML", "Mali"],
  ["MT", "Malta"],
  ["MH", "Marshall Islands"],
  ["MR", "Mauritania"],
  ["MU", "Mauritius"],
  ["MX", "Mexico"],
  ["FM", "Micronesia"],
  ["MD", "Moldova"],
  ["MC", "Monaco"],
  ["MN", "Mongolia"],
  ["ME", "Montenegro"],
  ["MA", "Morocco"],
  ["MZ", "Mozambique"],
  ["MM", "Myanmar"],
  ["NA", "Namibia"],
  ["NR", "Nauru"],
  ["NP", "Nepal"],
  ["NI", "Nicaragua"],
  ["NE", "Niger"],
  ["NG", "Nigeria"],
  ["MK", "North Macedonia"],
  ["NO", "Norway"],
  ["PK", "Pakistan"],
  ["PW", "Palau"],
  ["PS", "Palestine"],
  ["PA", "Panama"],
  ["PG", "Papua New Guinea"],
  ["PY", "Paraguay"],
  ["PE", "Peru"],
  ["PH", "Philippines"],
  ["PL", "Poland"],
  ["PT", "Portugal"],
  ["RO", "Romania"],
  ["RU", "Russia"],
  ["RW", "Rwanda"],
  ["KN", "Saint Kitts and Nevis"],
  ["LC", "Saint Lucia"],
  ["VC", "Saint Vincent and the Grenadines"],
  ["WS", "Samoa"],
  ["SM", "San Marino"],
  ["ST", "Sao Tome and Principe"],
  ["SN", "Senegal"],
  ["RS", "Serbia"],
  ["SC", "Seychelles"],
  ["SL", "Sierra Leone"],
  ["SK", "Slovakia"],
  ["SI", "Slovenia"],
  ["SB", "Solomon Islands"],
  ["SO", "Somalia"],
  ["ZA", "South Africa"],
  ["SS", "South Sudan"],
  ["ES", "Spain"],
  ["LK", "Sri Lanka"],
  ["SD", "Sudan"],
  ["SR", "Suriname"],
  ["SE", "Sweden"],
  ["SY", "Syria"],
  ["TW", "Taiwan"],
  ["TJ", "Tajikistan"],
  ["TZ", "Tanzania"],
  ["TH", "Thailand"],
  ["TL", "Timor-Leste"],
  ["TG", "Togo"],
  ["TO", "Tonga"],
  ["TT", "Trinidad and Tobago"],
  ["TN", "Tunisia"],
  ["TR", "Turkey"],
  ["TM", "Turkmenistan"],
  ["TV", "Tuvalu"],
  ["UG", "Uganda"],
  ["UA", "Ukraine"],
  ["UY", "Uruguay"],
  ["UZ", "Uzbekistan"],
  ["VU", "Vanuatu"],
  ["VA", "Vatican City"],
  ["VE", "Venezuela"],
  ["VN", "Vietnam"],
  ["YE", "Yemen"],
  ["ZM", "Zambia"],
  ["ZW", "Zimbabwe"],
];

// States / UTs / Provinces mapped to ISO-2 Country Codes
const STATES_BY_COUNTRY: Record<string, Array<[string, string]>> = {
  IN: [
    ["IN-MH", "Maharashtra"],
    ["IN-KA", "Karnataka"],
    ["IN-DL", "Delhi (NCT)"],
    ["IN-GJ", "Gujarat"],
    ["IN-TN", "Tamil Nadu"],
    ["IN-TG", "Telangana"],
    ["IN-WB", "West Bengal"],
    ["IN-UP", "Uttar Pradesh"],
    ["IN-RJ", "Rajasthan"],
    ["IN-KL", "Kerala"],
    ["IN-MP", "Madhya Pradesh"],
    ["IN-PB", "Punjab"],
    ["IN-HR", "Haryana"],
    ["IN-AP", "Andhra Pradesh"],
    ["IN-GA", "Goa"],
    ["IN-BR", "Bihar"],
    ["IN-OR", "Odisha"],
    ["IN-AS", "Assam"],
    ["IN-JH", "Jharkhand"],
    ["IN-CT", "Chhattisgarh"],
    ["IN-UT", "Uttarakhand"],
    ["IN-HP", "Himachal Pradesh"],
    ["IN-CH", "Chandigarh"],
    ["IN-JK", "Jammu and Kashmir"],
    ["IN-LA", "Ladakh"],
    ["IN-PY", "Puducherry"],
    ["IN-AR", "Arunachal Pradesh"],
    ["IN-MN", "Manipur"],
    ["IN-ML", "Meghalaya"],
    ["IN-MZ", "Mizoram"],
    ["IN-NL", "Nagaland"],
    ["IN-SK", "Sikkim"],
    ["IN-TR", "Tripura"],
    ["IN-AN", "Andaman and Nicobar Islands"],
    ["IN-DN", "Dadra and Nagar Haveli and Daman and Diu"],
    ["IN-LD", "Lakshadweep"],
  ],
  US: [
    ["US-CA", "California"],
    ["US-TX", "Texas"],
    ["US-NY", "New York"],
    ["US-NJ", "New Jersey"],
    ["US-WA", "Washington"],
    ["US-IL", "Illinois"],
    ["US-MA", "Massachusetts"],
    ["US-GA", "Georgia"],
    ["US-VA", "Virginia"],
    ["US-FL", "Florida"],
    ["US-NC", "North Carolina"],
    ["US-PA", "Pennsylvania"],
    ["US-MI", "Michigan"],
    ["US-OH", "Ohio"],
  ],
  GB: [
    ["GB-ENG", "England"],
    ["GB-SCT", "Scotland"],
    ["GB-WLS", "Wales"],
    ["GB-NIR", "Northern Ireland"],
  ],
  CA: [
    ["CA-ON", "Ontario"],
    ["CA-BC", "British Columbia"],
    ["CA-AB", "Alberta"],
    ["CA-QC", "Quebec"],
    ["CA-MB", "Manitoba"],
    ["CA-NS", "Nova Scotia"],
  ],
  AU: [
    ["AU-NSW", "New South Wales"],
    ["AU-VIC", "Victoria"],
    ["AU-QLD", "Queensland"],
    ["AU-WA", "Western Australia"],
    ["AU-SA", "South Australia"],
    ["AU-ACT", "Australian Capital Territory"],
  ],
  AE: [
    ["AE-DU", "Dubai"],
    ["AE-AZ", "Abu Dhabi"],
    ["AE-SH", "Sharjah"],
    ["AE-AJ", "Ajman"],
  ],
  SG: [["SG-01", "Singapore"]],
  DE: [
    ["DE-BE", "Berlin"],
    ["DE-BY", "Bavaria"],
    ["DE-HE", "Hesse"],
    ["DE-NW", "North Rhine-Westphalia"],
    ["DE-BW", "Baden-Württemberg"],
  ],
  NZ: [
    ["NZ-AUK", "Auckland"],
    ["NZ-WGN", "Wellington"],
    ["NZ-CAN", "Canterbury"],
  ],
};

// Major Cities mapped cleanly to State codes
const CITIES_BY_STATE: Record<string, string[]> = {
  "IN-MH": [
    "Pune",
    "Mumbai",
    "Thane",
    "Navi Mumbai",
    "Nagpur",
    "Nashik",
    "Chhatrapati Sambhajinagar (Aurangabad)",
    "Kolhapur",
    "Solapur",
    "Satara",
    "Sangli",
    "Ahmednagar",
    "Jalgaon",
    "Amravati",
    "Ratnagiri",
  ],
  "IN-KA": [
    "Bengaluru",
    "Mysuru",
    "Mangaluru",
    "Hubballi-Dharwad",
    "Belagavi",
    "Udupi",
    "Shivamogga",
  ],
  "IN-DL": ["New Delhi", "Delhi"],
  "IN-GJ": [
    "Ahmedabad",
    "Surat",
    "Vadodara",
    "Rajkot",
    "Gandhinagar",
    "Bhavnagar",
    "Jamnagar",
    "Anand",
  ],
  "IN-TN": [
    "Chennai",
    "Coimbatore",
    "Madurai",
    "Tiruchirappalli",
    "Salem",
    "Vellore",
    "Erode",
  ],
  "IN-TG": ["Hyderabad", "Secunderabad", "Warangal", "Nizamabad", "Karimnagar"],
  "IN-WB": ["Kolkata", "Howrah", "Durgapur", "Siliguri", "Asansol"],
  "IN-UP": [
    "Lucknow",
    "Noida",
    "Ghaziabad",
    "Kanpur",
    "Varanasi",
    "Prayagraj",
    "Agra",
    "Meerut",
  ],
  "IN-RJ": ["Jaipur", "Jodhpur", "Udaipur", "Kota", "Ajmer", "Bikaner"],
  "IN-KL": ["Kochi", "Thiruvananthapuram", "Kozhikode", "Thrissur", "Kottayam"],
  "IN-MP": ["Indore", "Bhopal", "Gwalior", "Jabalpur", "Ujjain"],
  "IN-PB": ["Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Mohali"],
  "IN-HR": ["Gurugram", "Faridabad", "Panchkula", "Panipat", "Karnal"],
  "IN-AP": ["Visakhapatnam", "Vijayawada", "Guntur", "Tirupati", "Kakinada"],
  "IN-GA": ["Panaji", "Margao", "Mapusa", "Vasco da Gama"],
  "IN-BR": ["Patna", "Gaya", "Muzaffarpur", "Bhagalpur"],
  "IN-OR": ["Bhubaneswar", "Cuttack", "Rourkela", "Puri"],
  "IN-AS": ["Guwahati", "Dibrugarh", "Silchar", "Jorhat"],
  "IN-JH": ["Ranchi", "Jamshedpur", "Dhanbad", "Bokaro"],
  "IN-CT": ["Raipur", "Bilaspur", "Durg", "Bhilai"],
  "IN-UT": ["Dehradun", "Haridwar", "Haldwani", "Nainital"],
  "IN-HP": ["Shimla", "Dharamshala", "Solan", "Mandi"],
  "IN-CH": ["Chandigarh"],
  "IN-JK": ["Srinagar", "Jammu"],
  "IN-LA": ["Leh", "Kargil"],
  "IN-PY": ["Puducherry"],
  "IN-AR": ["Itanagar"],
  "IN-MN": ["Imphal"],
  "IN-ML": ["Shillong"],
  "IN-MZ": ["Aizawl"],
  "IN-NL": ["Kohima", "Dimapur"],
  "IN-SK": ["Gangtok"],
  "IN-TR": ["Agartala"],
  "IN-AN": ["Port Blair"],
  "IN-DN": ["Silvassa", "Daman"],
  "IN-LD": ["Kavaratti"],
  "US-CA": ["San Francisco", "San Jose", "Los Angeles", "San Diego", "Sacramento"],
  "US-TX": ["Dallas", "Austin", "Houston", "San Antonio"],
  "US-NY": ["New York City", "Buffalo", "Albany"],
  "US-NJ": ["Jersey City", "Edison", "Princeton", "Newark"],
  "US-WA": ["Seattle", "Bellevue", "Redmond"],
  "US-IL": ["Chicago", "Naperville"],
  "US-MA": ["Boston", "Cambridge"],
  "US-GA": ["Atlanta"],
  "US-VA": ["Arlington", "Reston", "Richmond"],
  "US-FL": ["Miami", "Orlando", "Tampa"],
  "US-NC": ["Charlotte", "Raleigh"],
  "US-PA": ["Philadelphia", "Pittsburgh"],
  "US-MI": ["Detroit", "Ann Arbor"],
  "US-OH": ["Columbus", "Cleveland", "Cincinnati"],
  "GB-ENG": ["London", "Manchester", "Birmingham", "Leeds", "Bristol", "Reading"],
  "GB-SCT": ["Edinburgh", "Glasgow"],
  "GB-WLS": ["Cardiff"],
  "GB-NIR": ["Belfast"],
  "CA-ON": ["Toronto", "Mississauga", "Brampton", "Ottawa", "Waterloo"],
  "CA-BC": ["Vancouver", "Surrey", "Victoria"],
  "CA-AB": ["Calgary", "Edmonton"],
  "CA-QC": ["Montreal"],
  "CA-MB": ["Winnipeg"],
  "CA-NS": ["Halifax"],
  "AU-NSW": ["Sydney", "Parramatta", "Newcastle"],
  "AU-VIC": ["Melbourne", "Geelong"],
  "AU-QLD": ["Brisbane", "Gold Coast"],
  "AU-WA": ["Perth"],
  "AU-SA": ["Adelaide"],
  "AU-ACT": ["Canberra"],
  "AE-DU": ["Dubai"],
  "AE-AZ": ["Abu Dhabi"],
  "AE-SH": ["Sharjah"],
  "AE-AJ": ["Ajman"],
  "SG-01": ["Singapore"],
  "DE-BE": ["Berlin"],
  "DE-BY": ["Munich"],
  "DE-HE": ["Frankfurt"],
  "DE-NW": ["Düsseldorf", "Cologne"],
  "DE-BW": ["Stuttgart"],
  "NZ-AUK": ["Auckland"],
  "NZ-WGN": ["Wellington"],
  "NZ-CAN": ["Christchurch"],
};

function slugCode(input: string): string {
  return input
    .toLowerCase()
    .replace(/[₹]/g, "inr_")
    .replace(/[–—/-]+/g, "_")
    .replace(/[^a-z0-9_]+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "");
}

function buildHeightValues(): SeedLookupValue[] {
  const rows: SeedLookupValue[] = [];
  let order = 1;
  // Standard matrimony height ladder: 137 cm (4'6") through 213 cm (7'0")
  for (let cm = 137; cm <= 213; cm += 1) {
    const totalInches = Math.round(cm / 2.54);
    const feet = Math.floor(totalInches / 12);
    const inches = totalInches % 12;
    rows.push({
      categoryCode: "height_cm",
      lookupCode: String(cm),
      displayValue: `${feet}'${inches}" (${cm} cm)`,
      displayOrder: order++,
      metadata: { cm, feet, inches },
    });
  }
  return rows;
}

function listValues(
  categoryCode: string,
  entries: Array<[string, string, Record<string, unknown>?]>,
  isSystem: boolean = false
): SeedLookupValue[] {
  return entries.map(([code, label, metadata], idx) => ({
    categoryCode,
    lookupCode: code,
    displayValue: label,
    displayOrder: idx + 1,
    isSystem,
    metadata: metadata ?? {},
  }));
}

export function buildSeedLookupValues(): SeedLookupValue[] {
  const values: SeedLookupValue[] = [];

  // 1. Profile Creator (Excel #1)
  values.push(
    ...listValues("profile_creator", [
      ["self", "Self"],
      ["father", "Father"],
      ["mother", "Mother"],
      ["son", "Son"],
      ["daughter", "Daughter"],
      ["brother", "Brother"],
      ["sister", "Sister"],
      ["spouse_partner", "Spouse/partner"],
      ["relative", "Relative"],
      ["friend", "Friend"],
      ["guardian", "Guardian"],
      ["other", "Other"],
    ])
  );

  // 2. Creator Relationship (Excel #2)
  values.push(
    ...listValues("creator_relationship", [
      ["father", "Father"],
      ["mother", "Mother"],
      ["son", "Son"],
      ["daughter", "Daughter"],
      ["brother", "Brother"],
      ["sister", "Sister"],
      ["grandparent", "Grandparent"],
      ["uncle_aunt", "Uncle/Aunt"],
      ["cousin", "Cousin"],
      ["guardian", "Guardian"],
      ["relative", "Relative"],
      ["friend", "Friend"],
      ["other", "Other"],
    ])
  );

  // 3. Gender (Excel #3 — Inclusive configurable)
  values.push(
    ...listValues("gender", [
      ["woman", "Woman"],
      ["man", "Man"],
      ["non_binary", "Non-binary"],
      ["prefer_to_self_describe", "Prefer to self-describe"],
      ["prefer_not_to_say", "Prefer not to say"],
    ])
  );

  // 4. Marital Status (Excel #4)
  values.push(
    ...listValues("marital_status", [
      ["never_married", "Never married"],
      ["divorced", "Divorced"],
      ["widowed", "Widowed"],
      ["separated", "Separated"],
      ["awaiting_divorce", "Awaiting divorce"],
      ["other", "Other"],
      ["prefer_not_to_say", "Prefer not to say"],
    ])
  );

  // 5. Religion (Excel #5)
  values.push(
    ...listValues("religion", [
      ["hindu", "Hindu"],
      ["muslim", "Muslim"],
      ["christian", "Christian"],
      ["sikh", "Sikh"],
      ["jain", "Jain"],
      ["buddhist", "Buddhist"],
      ["jewish", "Jewish"],
      ["other", "Other"],
      ["no_religion", "No religion"],
      ["prefer_not_to_say", "Prefer not to say"],
    ])
  );

  // 6. Community / Denomination (Excel #6 — Hierarchical child of Religion)
  const communitiesByReligion: Record<string, Array<[string, string]>> = {
    hindu: [
      ["maratha", "Maratha"],
      ["brahmin", "Brahmin"],
      ["ckp", "CKP (Chandraseniya Kayastha Prabhu)"],
      ["marwari", "Marwari"],
      ["agarwal", "Agarwal"],
      ["gujarati_patel", "Patel / Patidar"],
      ["rajput", "Rajput"],
      ["kayastha", "Kayastha"],
      ["lingayat", "Lingayat"],
      ["nair", "Nair"],
      ["reddy", "Reddy"],
      ["iyer_iyengar", "Iyer / Iyengar"],
      ["sindhi", "Sindhi"],
      ["khatri_arora", "Khatri / Arora"],
      ["kunbi", "Kunbi"],
      ["mali", "Mali"],
      ["sonar_daivadnya", "Sonar / Daivadnya"],
      ["bhandari", "Bhandari"],
      ["hindu_other", "Other"],
      ["hindu_not_specified", "Not specified"],
      ["hindu_prefer_not_to_say", "Prefer not to say"],
    ],
    muslim: [
      ["sunni", "Sunni"],
      ["shia", "Shia"],
      ["bohra", "Bohra"],
      ["khoja", "Khoja"],
      ["memon", "Memon"],
      ["muslim_other", "Other"],
      ["muslim_not_specified", "Not specified"],
      ["muslim_prefer_not_to_say", "Prefer not to say"],
    ],
    christian: [
      ["roman_catholic", "Roman Catholic"],
      ["protestant", "Protestant"],
      ["orthodox", "Orthodox"],
      ["syrian_christian", "Syrian Christian"],
      ["east_indian_catholic", "East Indian Catholic"],
      ["christian_other", "Other"],
      ["christian_not_specified", "Not specified"],
      ["christian_prefer_not_to_say", "Prefer not to say"],
    ],
    sikh: [
      ["jat_sikh", "Jat Sikh"],
      ["khatri_sikh", "Khatri Sikh"],
      ["ramgarhia", "Ramgarhia"],
      ["gursikh", "Gursikh"],
      ["sikh_other", "Other"],
      ["sikh_not_specified", "Not specified"],
      ["sikh_prefer_not_to_say", "Prefer not to say"],
    ],
    jain: [
      ["shwetambar", "Shwetambar"],
      ["digambar", "Digambar"],
      ["oswal", "Oswal"],
      ["khandelwal", "Khandelwal"],
      ["jain_other", "Other"],
      ["jain_not_specified", "Not specified"],
      ["jain_prefer_not_to_say", "Prefer not to say"],
    ],
    buddhist: [
      ["navayana", "Navayana / Ambedkarite Buddhist"],
      ["theravada", "Theravada"],
      ["mahayana", "Mahayana"],
      ["vajrayana", "Vajrayana"],
      ["buddhist_other", "Other"],
      ["buddhist_not_specified", "Not specified"],
      ["buddhist_prefer_not_to_say", "Prefer not to say"],
    ],
    jewish: [
      ["bene_israel", "Bene Israel"],
      ["cochin_jewish", "Cochin Jewish"],
      ["baghdadi_jewish", "Baghdadi Jewish"],
      ["jewish_other", "Other"],
      ["jewish_not_specified", "Not specified"],
      ["jewish_prefer_not_to_say", "Prefer not to say"],
    ],
  };

  for (const [religionCode, items] of Object.entries(communitiesByReligion)) {
    items.forEach(([code, label], idx) => {
      values.push({
        categoryCode: "community_denomination",
        lookupCode: code,
        displayValue: label,
        parentCategoryCode: "religion",
        parentLookupCode: religionCode,
        displayOrder: idx + 1,
      });
    });
  }
  // Universal top-level community fallbacks (when religion is Other / No religion / unset)
  values.push(
    {
      categoryCode: "community_denomination",
      lookupCode: "parsi_zoroastrian",
      displayValue: "Parsi / Zoroastrian",
      parentCategoryCode: "religion",
      parentLookupCode: "other",
      displayOrder: 1,
    },
    {
      categoryCode: "community_denomination",
      lookupCode: "community_other_global",
      displayValue: "Other",
      parentCategoryCode: null,
      parentLookupCode: null,
      displayOrder: 900,
    },
    {
      categoryCode: "community_denomination",
      lookupCode: "community_not_specified",
      displayValue: "Not specified",
      parentCategoryCode: null,
      parentLookupCode: null,
      displayOrder: 901,
    },
    {
      categoryCode: "community_denomination",
      lookupCode: "community_prefer_not_to_say",
      displayValue: "Prefer not to say",
      parentCategoryCode: null,
      parentLookupCode: null,
      displayOrder: 902,
    }
  );

  // 7. Caste / Sub-caste (Excel #7 — Hierarchical child of Community + universal options)
  const subCastesByCommunity: Record<string, Array<[string, string]>> = {
    brahmin: [
      ["deshastha", "Deshastha"],
      ["kokanastha_chitpavan", "Kokanastha / Chitpavan"],
      ["karhade", "Karhade"],
      ["saraswat_gsb", "Saraswat / GSB"],
      ["kanyakubj", "Kanyakubj"],
      ["gaur_brahmin", "Gaur"],
      ["iyer", "Iyer"],
      ["iyengar", "Iyengar"],
      ["brahmin_no_bar", "No bar"],
      ["brahmin_other", "Other"],
    ],
    maratha: [
      ["96_kuli_maratha", "96 Kuli Maratha"],
      ["deshmukh", "Deshmukh"],
      ["kunbi_maratha", "Kunbi Maratha"],
      ["maratha_no_bar", "No bar"],
      ["maratha_other", "Other"],
    ],
    gujarati_patel: [
      ["leva_patel", "Leva Patel"],
      ["kadva_patel", "Kadva Patel"],
      ["patel_no_bar", "No bar"],
      ["patel_other", "Other"],
    ],
    shwetambar: [
      ["murtipujak", "Murtipujak"],
      ["sthanakvasi", "Sthanakvasi"],
      ["terapanthi", "Terapanthi"],
      ["shwetambar_no_bar", "No bar"],
    ],
    digambar: [
      ["bisapanthi", "Bisapanthi"],
      ["terapanthi_digambar", "Terapanthi"],
      ["digambar_no_bar", "No bar"],
    ],
  };

  for (const [commCode, items] of Object.entries(subCastesByCommunity)) {
    items.forEach(([code, label], idx) => {
      values.push({
        categoryCode: "caste_subcaste",
        lookupCode: code,
        displayValue: label,
        parentCategoryCode: "community_denomination",
        parentLookupCode: commCode,
        displayOrder: idx + 1,
      });
    });
  }
  values.push(
    {
      categoryCode: "caste_subcaste",
      lookupCode: "no_bar",
      displayValue: "No bar",
      parentCategoryCode: null,
      parentLookupCode: null,
      displayOrder: 900,
    },
    {
      categoryCode: "caste_subcaste",
      lookupCode: "not_specified",
      displayValue: "Not specified",
      parentCategoryCode: null,
      parentLookupCode: null,
      displayOrder: 901,
    },
    {
      categoryCode: "caste_subcaste",
      lookupCode: "prefer_not_to_say",
      displayValue: "Prefer not to say",
      parentCategoryCode: null,
      parentLookupCode: null,
      displayOrder: 902,
    },
    {
      categoryCode: "caste_subcaste",
      lookupCode: "other",
      displayValue: "Other",
      parentCategoryCode: null,
      parentLookupCode: null,
      displayOrder: 903,
    }
  );

  // 8. Mother Tongue / Languages (Excel #8 + ISO 639-1/2)
  values.push(
    ...listValues("mother_tongue", [
      ["mr", "Marathi", { iso639: "mr" }],
      ["hi", "Hindi", { iso639: "hi" }],
      ["en", "English", { iso639: "en" }],
      ["gu", "Gujarati", { iso639: "gu" }],
      ["bn", "Bengali", { iso639: "bn" }],
      ["pa", "Punjabi", { iso639: "pa" }],
      ["ta", "Tamil", { iso639: "ta" }],
      ["te", "Telugu", { iso639: "te" }],
      ["kn", "Kannada", { iso639: "kn" }],
      ["ml", "Malayalam", { iso639: "ml" }],
      ["ur", "Urdu", { iso639: "ur" }],
      ["or", "Odia", { iso639: "or" }],
      ["as", "Assamese", { iso639: "as" }],
      ["kok", "Konkani", { iso639: "kok" }],
      ["sa", "Sanskrit", { iso639: "sa" }],
      ["sd", "Sindhi", { iso639: "sd" }],
      ["ks", "Kashmiri", { iso639: "ks" }],
      ["mai", "Maithili", { iso639: "mai" }],
      ["doi", "Dogri", { iso639: "doi" }],
      ["mni", "Manipuri", { iso639: "mni" }],
      ["ne", "Nepali", { iso639: "ne" }],
      ["tcy", "Tulu", { iso639: "tcy" }],
      ["other", "Other", {}],
    ])
  );

  // 9. Country (Excel #9 — Full ISO 3166-1 list)
  ISO_COUNTRIES.forEach(([iso2, name], idx) => {
    values.push({
      categoryCode: "country",
      lookupCode: iso2,
      displayValue: name,
      displayOrder: idx + 1,
      metadata: { iso2 },
    });
  });

  // 10. State / Province (Excel #10 — Dependent on Country)
  for (const [countryCode, stateEntries] of Object.entries(STATES_BY_COUNTRY)) {
    stateEntries.forEach(([stateCode, stateName], idx) => {
      values.push({
        categoryCode: "state_province",
        lookupCode: stateCode,
        displayValue: stateName,
        parentCategoryCode: "country",
        parentLookupCode: countryCode,
        displayOrder: idx + 1,
        metadata: { countryIso2: countryCode },
      });
    });
  }
  values.push({
    categoryCode: "state_province",
    lookupCode: "other",
    displayValue: "Other",
    parentCategoryCode: null,
    parentLookupCode: null,
    displayOrder: 999,
  });

  // 11. City / Town (Excel #11 — Dependent on State / Province)
  for (const [stateCode, cities] of Object.entries(CITIES_BY_STATE)) {
    cities.forEach((cityName, idx) => {
      values.push({
        categoryCode: "city_town",
        lookupCode: `${stateCode.toLowerCase()}_${slugCode(cityName)}`,
        displayValue: cityName,
        parentCategoryCode: "state_province",
        parentLookupCode: stateCode,
        displayOrder: idx + 1,
      });
    });
  }
  values.push({
    categoryCode: "city_town",
    lookupCode: "other",
    displayValue: "Other",
    parentCategoryCode: null,
    parentLookupCode: null,
    displayOrder: 999,
  });

  // 12. Citizenship (Excel #12 — Country reference + Stateless + Prefer not to say)
  ISO_COUNTRIES.slice(0, 30).forEach(([iso2, name], idx) => {
    values.push({
      categoryCode: "citizenship",
      lookupCode: iso2,
      displayValue: name,
      displayOrder: idx + 1,
      metadata: { iso2 },
    });
  });
  values.push(
    {
      categoryCode: "citizenship",
      lookupCode: "stateless",
      displayValue: "Stateless",
      displayOrder: 900,
    },
    {
      categoryCode: "citizenship",
      lookupCode: "other",
      displayValue: "Other",
      displayOrder: 901,
    },
    {
      categoryCode: "citizenship",
      lookupCode: "prefer_not_to_say",
      displayValue: "Prefer not to say",
      displayOrder: 902,
    }
  );

  // 13. Residency Status (Excel #13)
  values.push(
    ...listValues("residency_status", [
      ["citizen", "Citizen"],
      ["permanent_resident", "Permanent resident"],
      ["work_visa", "Work visa"],
      ["student_visa", "Student visa"],
      ["temporary_visa", "Temporary visa"],
      ["dependent_visa", "Dependent visa"],
      ["other", "Other"],
      ["prefer_not_to_say", "Prefer not to say"],
    ])
  );

  // 14. Education Level (Excel #14)
  values.push(
    ...listValues("education_level", [
      ["no_formal_education", "No formal education"],
      ["primary", "Primary"],
      ["secondary", "Secondary"],
      ["higher_secondary", "Higher secondary"],
      ["certificate", "Certificate"],
      ["diploma", "Diploma"],
      ["bachelors", "Bachelor's"],
      ["masters", "Master's"],
      ["doctorate", "Doctorate"],
      ["professional_qualification", "Professional qualification"],
      ["other", "Other"],
      ["prefer_not_to_say", "Prefer not to say"],
    ])
  );

  // 15. Education Stream (Excel #15 — Child of Education Level / universal streams)
  const streams: Array<[string, string, string | null]> = [
    ["arts", "Arts", "bachelors"],
    ["science", "Science", "bachelors"],
    ["commerce", "Commerce", "bachelors"],
    ["engineering", "Engineering", "bachelors"],
    ["medicine", "Medicine", "professional_qualification"],
    ["law", "Law", "professional_qualification"],
    ["management", "Management", "masters"],
    ["it_computer_science", "IT/Computer Science", "bachelors"],
    ["education", "Education", "bachelors"],
    ["design", "Design", "bachelors"],
    ["agriculture", "Agriculture", "bachelors"],
    ["other", "Other", null],
  ];
  streams.forEach(([code, label, parentCode], idx) => {
    values.push({
      categoryCode: "education_stream",
      lookupCode: code,
      displayValue: label,
      parentCategoryCode: parentCode ? "education_level" : null,
      parentLookupCode: parentCode,
      displayOrder: idx + 1,
    });
  });

  // 16. Degree / Qualification (Excel #16 — Child of Education Stream)
  const degrees: Array<[string, string, string | null]> = [
    ["ba", "BA", "arts"],
    ["bsc", "BSc", "science"],
    ["bcom", "BCom", "commerce"],
    ["be_btech", "BE/BTech", "engineering"],
    ["bca", "BCA", "it_computer_science"],
    ["bba", "BBA", "management"],
    ["ma", "MA", "arts"],
    ["msc", "MSc", "science"],
    ["mcom", "MCom", "commerce"],
    ["me_mtech", "ME/MTech", "engineering"],
    ["mca", "MCA", "it_computer_science"],
    ["mba", "MBA", "management"],
    ["mbbs", "MBBS", "medicine"],
    ["md", "MD", "medicine"],
    ["llb", "LLB", "law"],
    ["llm", "LLM", "law"],
    ["phd", "PhD", "science"],
    ["diploma", "Diploma", "engineering"],
    ["other", "Other", null],
  ];
  degrees.forEach(([code, label, parentStream], idx) => {
    values.push({
      categoryCode: "degree_qualification",
      lookupCode: code,
      displayValue: label,
      parentCategoryCode: parentStream ? "education_stream" : null,
      parentLookupCode: parentStream,
      displayOrder: idx + 1,
    });
  });

  // 17. Employment Status (Excel #17)
  values.push(
    ...listValues("employment_status", [
      ["employed", "Employed"],
      ["self_employed", "Self-employed"],
      ["business_owner", "Business owner"],
      ["freelancer", "Freelancer"],
      ["homemaker", "Homemaker"],
      ["student", "Student"],
      ["not_currently_working", "Not currently working"],
      ["retired", "Retired"],
      ["unable_to_work", "Unable to work"],
      ["other", "Other"],
      ["prefer_not_to_say", "Prefer not to say"],
    ])
  );

  // 18. Employment Sector (Excel #18)
  values.push(
    ...listValues("employment_sector", [
      ["government", "Government"],
      ["public_sector", "Public sector"],
      ["private_sector", "Private sector"],
      ["multinational", "Multinational"],
      ["non_profit_ngo", "Non-profit/NGO"],
      ["family_business", "Family business"],
      ["self_employed", "Self-employed"],
      ["other", "Other"],
      ["prefer_not_to_say", "Prefer not to say"],
    ])
  );

  // 19. Industry (Excel #19)
  values.push(
    ...listValues("industry", [
      ["it_software", "IT/Software"],
      ["banking_finance", "Banking/Finance"],
      ["healthcare", "Healthcare"],
      ["education", "Education"],
      ["engineering_manufacturing", "Engineering/Manufacturing"],
      ["government", "Government"],
      ["legal", "Legal"],
      ["hospitality", "Hospitality"],
      ["retail", "Retail"],
      ["media_entertainment", "Media/Entertainment"],
      ["agriculture", "Agriculture"],
      ["construction_real_estate", "Construction/Real Estate"],
      ["consulting", "Consulting"],
      ["transport_logistics", "Transport/Logistics"],
      ["other", "Other"],
    ])
  );

  // 20. Occupation (Excel #20)
  values.push(
    ...listValues("occupation", [
      ["engineer", "Engineer"],
      ["software_professional", "Software professional"],
      ["doctor", "Doctor"],
      ["nurse", "Nurse"],
      ["teacher", "Teacher"],
      ["professor", "Professor"],
      ["accountant", "Accountant"],
      ["lawyer", "Lawyer"],
      ["architect", "Architect"],
      ["government_employee", "Government employee"],
      ["civil_servant", "Civil servant"],
      ["business_owner", "Business owner"],
      ["entrepreneur", "Entrepreneur"],
      ["artist", "Artist"],
      ["designer", "Designer"],
      ["sales_marketing", "Sales/Marketing"],
      ["consultant", "Consultant"],
      ["researcher", "Researcher"],
      ["skilled_trades", "Skilled trades"],
      ["homemaker", "Homemaker"],
      ["student", "Student"],
      ["other", "Other"],
    ])
  );

  // 21. Annual Income Range (INR) (Excel #21)
  values.push(
    ...listValues("annual_income_inr", [
      ["below_2_lakh", "Below ₹2 lakh"],
      ["2_5_lakh", "₹2–5 lakh"],
      ["5_10_lakh", "₹5–10 lakh"],
      ["10_15_lakh", "₹10–15 lakh"],
      ["15_20_lakh", "₹15–20 lakh"],
      ["20_30_lakh", "₹20–30 lakh"],
      ["30_50_lakh", "₹30–50 lakh"],
      ["50_lakh_1_crore", "₹50 lakh–₹1 crore"],
      ["above_1_crore", "Above ₹1 crore"],
      ["prefer_not_to_say", "Prefer not to say"],
    ])
  );

  // 22. Family Type (Excel #22)
  values.push(
    ...listValues("family_type", [
      ["nuclear", "Nuclear"],
      ["joint", "Joint"],
      ["extended", "Extended"],
      ["other", "Other"],
      ["prefer_not_to_say", "Prefer not to say"],
    ])
  );

  // 23. Family Values (Excel #23)
  values.push(
    ...listValues("family_values", [
      ["traditional", "Traditional"],
      ["moderate", "Moderate"],
      ["liberal", "Liberal"],
      ["prefer_to_describe", "Prefer to describe"],
      ["prefer_not_to_say", "Prefer not to say"],
    ])
  );

  // 24. Parent Status (Excel #24)
  values.push(
    ...listValues("parent_status", [
      ["employed", "Employed"],
      ["self_employed", "Self-employed"],
      ["business", "Business"],
      ["homemaker", "Homemaker"],
      ["retired", "Retired"],
      ["deceased", "Deceased"],
      ["not_in_contact", "Not in contact"],
      ["prefer_not_to_say", "Prefer not to say"],
      ["other", "Other"],
    ])
  );

  // 25. Food Preference (Excel #25)
  values.push(
    ...listValues("food_preference", [
      ["vegetarian", "Vegetarian"],
      ["eggetarian", "Eggetarian"],
      ["non_vegetarian", "Non-vegetarian"],
      ["vegan", "Vegan"],
      ["pescatarian", "Pescatarian"],
      ["other", "Other"],
      ["prefer_not_to_say", "Prefer not to say"],
    ])
  );

  // 26. Smoking Habit (Excel #26)
  values.push(
    ...listValues("smoking_habit", [
      ["no", "No"],
      ["occasionally", "Occasionally"],
      ["yes", "Yes"],
      ["prefer_not_to_say", "Prefer not to say"],
    ])
  );

  // 27. Drinking Habit (Excel #27)
  values.push(
    ...listValues("drinking_habit", [
      ["no", "No"],
      ["occasionally", "Occasionally"],
      ["socially", "Socially"],
      ["yes", "Yes"],
      ["prefer_not_to_say", "Prefer not to say"],
    ])
  );

  // 28. Fitness / Exercise (Excel #28)
  values.push(
    ...listValues("fitness_exercise", [
      ["regular", "Regular"],
      ["sometimes", "Sometimes"],
      ["rarely", "Rarely"],
      ["not_currently", "Not currently"],
      ["prefer_not_to_say", "Prefer not to say"],
    ])
  );

  // 29. Hobbies / Interests (Excel #29)
  values.push(
    ...listValues("hobbies_interests", [
      ["reading", "Reading"],
      ["music", "Music"],
      ["movies", "Movies"],
      ["travel", "Travel"],
      ["cooking", "Cooking"],
      ["sports", "Sports"],
      ["fitness", "Fitness"],
      ["art", "Art"],
      ["photography", "Photography"],
      ["gardening", "Gardening"],
      ["volunteering", "Volunteering"],
      ["technology", "Technology"],
      ["gaming", "Gaming"],
      ["dance", "Dance"],
      ["writing", "Writing"],
      ["other", "Other"],
    ])
  );

  // 30. Pets Preference (Excel #30)
  values.push(
    ...listValues("pets_preference", [
      ["has_pets", "Has pets"],
      ["likes_pets", "Likes pets"],
      ["comfortable_with_pets", "Comfortable with pets"],
      ["does_not_prefer_pets", "Does not prefer pets"],
      ["allergic", "Allergic"],
      ["prefer_not_to_say", "Prefer not to say"],
    ])
  );

  // 31. Travel Preference (Excel #31)
  values.push(
    ...listValues("travel_preference", [
      ["enjoys_travel", "Enjoys travel"],
      ["occasional_travel", "Occasional travel"],
      ["prefer_staying_local", "Prefer staying local"],
      ["depends", "Depends"],
      ["prefer_not_to_say", "Prefer not to say"],
    ])
  );

  // 32. Personality (Excel #32)
  values.push(
    ...listValues("personality", [
      ["introvert", "Introvert"],
      ["extrovert", "Extrovert"],
      ["ambivert", "Ambivert"],
      ["prefer_to_describe", "Prefer to describe"],
    ])
  );

  // 33. Manglik Status (Excel #33)
  values.push(
    ...listValues("manglik_status", [
      ["manglik", "Manglik"],
      ["non_manglik", "Non-Manglik"],
      ["anshik_manglik", "Anshik Manglik"],
      ["dont_know", "Don't know"],
      ["not_applicable", "Not applicable"],
      ["prefer_not_to_say", "Prefer not to say"],
    ])
  );

  // 34. Rashi (Excel #34 — 12 standard Rashis + Don't know)
  values.push(
    ...listValues("rashi", [
      ["mesh", "Mesh (Aries)"],
      ["vrishabh", "Vrishabh (Taurus)"],
      ["mithun", "Mithun (Gemini)"],
      ["karka", "Karka (Cancer)"],
      ["simha", "Simha (Leo)"],
      ["kanya", "Kanya (Virgo)"],
      ["tula", "Tula (Libra)"],
      ["vrishchik", "Vrishchik (Scorpio)"],
      ["dhanu", "Dhanu (Sagittarius)"],
      ["makar", "Makar (Capricorn)"],
      ["kumbh", "Kumbh (Aquarius)"],
      ["meen", "Meen (Pisces)"],
      ["dont_know", "Don't know"],
    ])
  );

  // 35. Nakshatra (Excel #35 — All 27 standard Vedic Nakshatras + Don't know)
  values.push(
    ...listValues("nakshatra", [
      ["ashwini", "Ashwini"],
      ["bharani", "Bharani"],
      ["krittika", "Krittika"],
      ["rohini", "Rohini"],
      ["mrigashira", "Mrigashira"],
      ["ardra", "Ardra"],
      ["punarvasu", "Punarvasu"],
      ["pushya", "Pushya"],
      ["ashlesha", "Ashlesha"],
      ["magha", "Magha"],
      ["purva_phalguni", "Purva Phalguni"],
      ["uttara_phalguni", "Uttara Phalguni"],
      ["hasta", "Hasta"],
      ["chitra", "Chitra"],
      ["swati", "Swati"],
      ["vishakha", "Vishakha"],
      ["anuradha", "Anuradha"],
      ["jyeshtha", "Jyeshtha"],
      ["mula", "Mula"],
      ["purva_ashadha", "Purva Ashadha"],
      ["uttara_ashadha", "Uttara Ashadha"],
      ["shravana", "Shravana"],
      ["dhanishta", "Dhanishta"],
      ["shatabhisha", "Shatabhisha"],
      ["purva_bhadrapada", "Purva Bhadrapada"],
      ["uttara_bhadrapada", "Uttara Bhadrapada"],
      ["revati", "Revati"],
      ["dont_know", "Don't know"],
    ])
  );

  // 36. Preference Wildcard (Excel #36)
  values.push(
    ...listValues("preference_wildcard", [
      ["any", "Any", { isWildcard: true }],
      ["no_preference", "No preference", { isWildcard: true }],
      ["no_bar", "No bar", { isWildcard: true }],
      ["open_to_discussion", "Open to discussion", { isWildcard: true }],
      ["not_specified", "Not specified", { isWildcard: true }],
    ])
  );

  // 37. Photo Visibility (Excel #37 — System-aligned with SAANJH photo vault codes)
  values.push(
    ...listValues(
      "photo_visibility",
      [
        ["blurred", "Blurred Teaser (Default — Privacy Protected)", { workbookLabel: "Members (Blurred)" }],
        ["after_mutual_interest", "Clear Only After Mutual Interest", { workbookLabel: "Hidden until interest accepted" }],
        ["by_owner_approval", "Clear Only By Explicit Owner Approval", { workbookLabel: "Accepted connections" }],
        ["hidden", "Completely Hidden (Only Me)", { workbookLabel: "Only me" }],
      ],
      true
    )
  );

  // 38. Profile Visibility (Excel #38 — System-controlled)
  values.push(
    ...listValues(
      "profile_visibility",
      [
        ["visible_to_members", "Visible to members"],
        ["hidden", "Hidden"],
        ["paused", "Paused"],
        ["only_approved_members", "Only approved members"],
      ],
      true
    )
  );

  // 39. Verification Status (Excel #39 — System-controlled)
  values.push(
    ...listValues(
      "verification_status",
      [
        ["not_started", "Not started"],
        ["pending", "Pending"],
        ["verified", "Verified"],
        ["rejected", "Rejected"],
        ["expired", "Expired"],
        ["requires_resubmission", "Requires resubmission"],
      ],
      true
    )
  );

  // 40. Profile Status (Excel #40 — System-controlled, synced with SAANJH enum)
  values.push(
    ...listValues(
      "profile_status",
      [
        ["draft", "Draft"],
        ["pending_review", "Pending review"],
        ["published", "Active / Published"],
        ["paused", "Paused"],
        ["hidden", "Hidden"],
        ["suspended", "Suspended"],
        ["deletion_requested", "Deletion requested"],
        ["deleted", "Deleted"],
      ],
      true
    )
  );

  // 41. Subscription Plan (Excel #41 — Aligned with SAANJH plans + workbook tiers)
  values.push(
    ...listValues("subscription_plan", [
      ["free", "Free"],
      ["basic", "Basic"],
      ["plus", "Plus"],
      ["premium", "Premium"],
      ["assisted", "Assisted (Elite)"],
      ["other", "Other"],
    ])
  );

  // 42. Currency (Excel #42 — ISO 4217)
  values.push(
    ...listValues("currency", [
      ["INR", "INR — Indian Rupee (₹)", { iso4217: "INR", symbol: "₹" }],
      ["USD", "USD — US Dollar ($)", { iso4217: "USD", symbol: "$" }],
      ["GBP", "GBP — British Pound (£)", { iso4217: "GBP", symbol: "£" }],
      ["EUR", "EUR — Euro (€)", { iso4217: "EUR", symbol: "€" }],
      ["AUD", "AUD — Australian Dollar (A$)", { iso4217: "AUD", symbol: "A$" }],
      ["CAD", "CAD — Canadian Dollar (C$)", { iso4217: "CAD", symbol: "C$" }],
      ["AED", "AED — UAE Dirham", { iso4217: "AED", symbol: "AED" }],
      ["SGD", "SGD — Singapore Dollar (S$)", { iso4217: "SGD", symbol: "S$" }],
      ["NZD", "NZD — New Zealand Dollar", { iso4217: "NZD", symbol: "NZ$" }],
      ["CHF", "CHF — Swiss Franc", { iso4217: "CHF", symbol: "CHF" }],
      ["JPY", "JPY — Japanese Yen", { iso4217: "JPY", symbol: "¥" }],
      ["OTHER", "Other", {}],
    ])
  );

  // --- 8 Discovered Missing SAANJH Lookups ---

  // 43. Height (cm & ft/in)
  values.push(...buildHeightValues());

  // 44. Seeking / Looking For
  values.push(
    ...listValues("seeking", [
      ["bride", "Bride"],
      ["groom", "Groom"],
      ["life_partner_companion", "Life partner / Companion"],
      ["remarriage_partner", "Remarriage partner"],
      ["open_to_discussion", "Open to discussion"],
      ["other", "Other"],
    ])
  );

  // 45. Children Preference
  values.push(
    ...listValues("children_preference", [
      ["open_to_children", "Open to having children"],
      ["prefer_no_children", "Prefer not to have children"],
      ["okay_with_partner_children", "Comfortable if partner has children"],
      ["have_children_not_seeking_more", "Have children, not seeking more"],
      ["open_to_discussion", "Open to discussion"],
      ["no_preference", "No preference"],
      ["prefer_not_to_say", "Prefer not to say"],
    ])
  );

  // 46. Safety Report Category (System-protected)
  values.push(
    ...listValues(
      "report_category",
      [
        ["harassment_or_abuse", "Harassment or Abuse"],
        ["fake_or_impersonation", "Suspected Fake / Impersonation"],
        ["financial_solicitation", "Financial Solicitation / Fraud"],
        ["privacy_violation", "Privacy Violation"],
        ["inappropriate_content", "Inappropriate Content"],
        ["underage_concern", "Underage Concern"],
        ["other", "Other"],
      ],
      true
    )
  );

  // 47. Block Reason Category (System-protected)
  values.push(
    ...listValues(
      "block_reason",
      [
        ["not_interested", "Not interested"],
        ["uncomfortable_behavior", "Uncomfortable behavior"],
        ["suspected_fake", "Suspected fake profile"],
        ["harassment", "Harassment"],
        ["other", "Other"],
      ],
      true
    )
  );

  // 48. Support Ticket Category
  values.push(
    ...listValues("support_ticket_category", [
      ["account_help", "Account Help"],
      ["privacy_question", "Privacy & Consent"],
      ["billing_and_refund", "Billing & Refund"],
      ["assisted_matchmaking", "Assisted Matchmaking"],
      ["safety_escalation", "Safety Escalation"],
      ["technical_issue", "Technical Issue"],
    ])
  );

  // 49. Contact Enquiry Topic
  values.push(
    ...listValues("contact_topic", [
      ["general_enquiry", "General Enquiry"],
      ["early_registration", "Early Registration Interest"],
      ["assisted_matchmaking", "Assisted Matchmaking Consultation"],
      ["family_delegation", "Family Manager Delegation Question"],
      ["privacy_safety_grievance", "Privacy, Safety or Grievance"],
    ])
  );

  // 50. Preferred Interface Language (ISO 639-1)
  values.push(
    ...listValues("preferred_language", [
      ["en", "English", { iso639: "en" }],
      ["mr", "Marathi (मराठी)", { iso639: "mr" }],
      ["hi", "Hindi (हिन्दी)", { iso639: "hi" }],
      ["gu", "Gujarati (ગુજરાતી)", { iso639: "gu" }],
    ])
  );

  return values;
}
