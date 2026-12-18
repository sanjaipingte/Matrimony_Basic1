export interface CommercialPlan {
  planCode: "BASIC" | "PREMIUM_3M" | "ELITE_3M";
  planName: string;
  tierBadge: string;
  summary: string;
  pricePaise: number;
  priceDisplay: string;
  durationLabel: string;
  durationDays: number | null;
  isIllustrative: boolean;
  highlighted?: boolean;
  features: string[];
  privacyNote: string;
}

/**
 * Sample commercial plan catalogue — configurable in database (`plans` + `plan_features`)
 * without code changes starting in Phase 6. Final pricing is subject to business
 * validation and tax/legal advice.
 */
export const COMMERCIAL_PLANS: CommercialPlan[] = [
  {
    planCode: "BASIC",
    planName: "SAANJH Basic",
    tierBadge: "Self-Service Start",
    summary:
      "Create your adult profile, verify your phone/email channel via OTP, and explore thoughtfully with full privacy defaults.",
    pricePaise: 0,
    priceDisplay: "Free",
    durationLabel: "No expiry",
    durationDays: null,
    isIllustrative: false,
    features: [
      "Free adult profile creation (individual or family-managed with adult approval)",
      "Phone & email OTP channel verification (confirms channel control)",
      "Blurred teaser photos by default with owner-controlled visibility",
      "Limited server-filtered discovery of eligible published profiles",
      "Limited interest allowance per cycle",
      "Block, report & safety tools included for every member",
    ],
    privacyNote:
      "Contact details stay strictly private until both members approve an explicit contact-sharing request.",
  },
  {
    planCode: "PREMIUM_3M",
    planName: "SAANJH Premium",
    tierBadge: "Most Popular — Illustrative",
    summary:
      "Deeper preference-based discovery, higher interest limits, and expanded profile context after mutual acceptance.",
    pricePaise: 199900,
    priceDisplay: "₹1,999",
    durationLabel: "per 3 months (90 days)",
    durationDays: 90,
    isIllustrative: true,
    highlighted: true,
    features: [
      "Everything in SAANJH Basic",
      "Advanced multi-criteria partner search & preference recommendations",
      "Higher monthly & overall interest allowance (admin-configurable)",
      "Expanded profile details visible after mutual interest acceptance",
      "Shortlisting & structured interest tracking",
      "Priority email & support desk assistance",
    ],
    privacyNote:
      "Paid membership never bypasses privacy: contact requests still require explicit mutual consent for exact fields.",
  },
  {
    planCode: "ELITE_3M",
    planName: "SAANJH Elite",
    tierBadge: "Assisted Matchmaking — Illustrative",
    summary:
      "All Premium self-service features combined with a dedicated human matchmaker, curated recommendations, and guided introductions.",
    pricePaise: 499900,
    priceDisplay: "₹4,999",
    durationLabel: "per 3 months (90 days)",
    durationDays: 90,
    isIllustrative: true,
    features: [
      "Everything in SAANJH Premium",
      "Dedicated human matchmaker assigned to your case",
      "Structured intake conversation to understand family & personal values",
      "Handpicked, preference-aligned curated recommendations",
      "Assisted introductions & thoughtful follow-ups with both sides",
      "Strict case-only access: your matchmaker sees only assigned cases",
    ],
    privacyNote:
      "Even in Assisted Matchmaking, personal contact details are shared only with mutual explicit consent.",
  },
];

export const PLAN_DISCLOSURES = {
  illustrativeNotice:
    "Prices shown for SAANJH Premium and SAANJH Elite are illustrative launch figures only. Final pricing, GST/tax treatment, feature limits, and service durations are subject to business validation and professional tax/legal review and are admin-configurable without code changes.",
  taxes:
    "Applicable Indian taxes (such as GST, if applicable at launch) will be itemized transparently on the checkout summary and receipt prior to payment.",
  renewal:
    "Memberships do not silently auto-charge without explicit consent. When a paid term ends, your account gracefully returns to SAANJH Basic entitlements while preserving your privacy settings.",
  payments:
    "Online payments only at launch via an approved Indian payment gateway. SAANJH never stores card numbers or CVV details.",
  cancellationAndRefund:
    "Cancellation and refund eligibility — including cooling-off terms and assisted-service commencement rules — are detailed in our Refund & Cancellation Policy prior to purchase.",
} as const;
