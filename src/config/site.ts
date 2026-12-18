export const SITE_CONFIG = {
  brandName: "SAANJH Matrimony",
  shortName: "SAANJH",
  workingBusinessName: "Saanjh Matchmaking Services",
  workingBusinessDisclaimer:
    "Saanjh Matchmaking Services is a working business name and is not claimed as a legally registered entity or trademark.",
  tagline: "Every Connection Deserves a Beautiful Beginning.",
  promise: "Your profile. Your privacy. Your decision.",
  homepageHeadline: "Your Story. Your Person. Your SAANJH.",
  homepageSubheadline:
    "Discover genuine connections with a matchmaking experience designed around your preferences and privacy.",
  primaryCtaLabel: "Create Your Free Profile",
  primaryCtaHref: "/get-started",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://saanjh-matrimony.example",
  contact: {
    city: "Pune, Maharashtra, India",
    email: "saanjh_support@gmail.com",
    phoneDisplay: "+91 70833 04455",
    phoneRaw: "7083304455",
    whatsappHref:
      "https://wa.me/917083304455?text=Hello%20SAANJH%20Matrimony%20Support%2C%20I%20would%20like%20to%20learn%20more%20about%20joining.",
    hours: "Monday – Saturday, 11:00 AM – 6:00 PM IST",
    language: "English",
  },
} as const;

export interface NavItem {
  label: string;
  href: string;
}

export const PRIMARY_NAV: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Membership", href: "/membership" },
  { label: "Assisted Matchmaking", href: "/assisted-matchmaking" },
  { label: "Safety & FAQs", href: "/safety" },
  { label: "Contact", href: "/contact" },
];

export const FOOTER_NAV = {
  explore: [
    { label: "About SAANJH", href: "/about" },
    { label: "How It Works", href: "/how-it-works" },
    { label: "Membership Plans", href: "/membership" },
    { label: "Assisted Matchmaking", href: "/assisted-matchmaking" },
    { label: "Success Stories", href: "/success-stories" },
  ],
  trustAndSupport: [
    { label: "Safety Centre & FAQs", href: "/safety" },
    { label: "Contact & Support", href: "/contact" },
    { label: "Grievance & Escalation", href: "/grievance" },
    { label: "Community Guidelines", href: "/community-guidelines" },
  ],
  policies: [
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Refund & Cancellation Policy", href: "/refund-policy" },
  ],
} as const;
