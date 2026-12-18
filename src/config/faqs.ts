export interface FaqItem {
  id: string;
  category:
    | "Privacy & Contact Consent"
    | "Verification & Authenticity"
    | "Family Delegation"
    | "Membership & Assisted Service"
    | "Safety & Data Rights";
  question: string;
  answer: string;
}

export const SAFETY_FAQS: FaqItem[] = [
  {
    id: "contact-privacy",
    category: "Privacy & Contact Consent",
    question:
      "When I accept an interest on SAANJH, does the other person automatically see my phone number or email?",
    answer:
      "No. Accepting an interest signals mutual openness to explore a connection — it is never treated as consent to share private contact details. Phone numbers, email addresses, and other restricted fields remain hidden until both members explicitly approve a separate contact-sharing request for those exact fields.",
  },
  {
    id: "exact-field-consent",
    category: "Privacy & Contact Consent",
    question:
      "Can I choose to share only my email address without sharing my phone number?",
    answer:
      "Yes. SAANJH's mutual contact-sharing workflow operates field by field. If someone requests both phone and email, you can approve only email and decline phone. Only the exact fields mutually approved are released, and you can revoke future platform access at any time.",
  },
  {
    id: "photo-privacy",
    category: "Privacy & Contact Consent",
    question: "Are my photos publicly visible on search engines or to visitors?",
    answer:
      "Never. Member photos are stored in private storage buckets (never public folders) and are shown in blurred teaser form by default to registered eligible members. Full photo access follows your privacy settings and explicit consent via short-lived, authorized links.",
  },
  {
    id: "otp-verification",
    category: "Verification & Authenticity",
    question:
      "Does OTP verification mean SAANJH has verified a member's legal identity or background?",
    answer:
      "No — and we believe in being completely transparent about this. Phone and email OTP verification confirms only that the registrant controls that phone number or email channel. It does not guarantee identity, marital status, employment, or background. We encourage families and individuals to take their time and conduct independent due diligence before making commitments.",
  },
  {
    id: "aadhaar-policy",
    category: "Verification & Authenticity",
    question: "Does SAANJH ask for my Aadhaar number or government ID to join?",
    answer:
      "No. SAANJH practices strict data minimization and does not collect Aadhaar numbers or high-risk identity documents by default.",
  },
  {
    id: "who-can-join",
    category: "Verification & Authenticity",
    question: "Who is welcome on SAANJH Matrimony?",
    answer:
      "SAANJH welcomes all eligible adults (18+) seeking meaningful marriage companionship — whether for a first marriage or remarriage (divorced, widowed, or separated where eligible), across younger, middle-aged, and senior adult life stages.",
  },
  {
    id: "family-delegation",
    category: "Family Delegation",
    question:
      "How does a parent or sibling help manage a profile without taking away the adult's autonomy?",
    answer:
      "Family managers sign in with their own separate account — never by sharing passwords. The adult profile owner must explicitly approve the delegation and chooses granular permissions (such as editing basic details or managing preferences). The adult can view action history and revoke access immediately at any moment.",
  },
  {
    id: "family-contact-consent",
    category: "Family Delegation",
    question:
      "Can a family manager share my phone number with another member without asking me?",
    answer:
      "No. Contact-sharing authority is off by default for family managers. A family manager cannot approve contact exchange unless the adult profile owner has separately and explicitly delegated that exact permission.",
  },
  {
    id: "assisted-privacy",
    category: "Membership & Assisted Service",
    question:
      "In Assisted Matchmaking, who inside SAANJH can see my private profile details?",
    answer:
      "Access follows strict least-privilege rules. A dedicated matchmaker can access only the customer cases explicitly assigned to them, and general support agents cannot read private profile contact fields or private notes by default. Privileged actions are audit-logged.",
  },
  {
    id: "pricing-status",
    category: "Membership & Assisted Service",
    question:
      "Are the Premium and Elite plan prices final, and can I pay right now?",
    answer:
      "The prices shown today (₹1,999 and ₹4,999 for 3 months) are illustrative pre-launch figures subject to business, tax, and legal validation. Online payment checkout will open only after our secure backend, payment gateway integration, and security testing are completed in later phases.",
  },
  {
    id: "block-report",
    category: "Safety & Data Rights",
    question: "What happens if I block or report someone?",
    answer:
      "Blocking immediately prevents further interactions, interest requests, and restricted viewing between both profiles. Reports are routed to our moderation queue for review, and you can also escalate urgent concerns directly through our Grievance & Support channel.",
  },
  {
    id: "pause-delete",
    category: "Safety & Data Rights",
    question: "Can I pause, hide, correct, or delete my profile and withdraw consent?",
    answer:
      "Yes. You remain in control throughout your journey: you can pause or hide your profile from discovery, correct inaccurate information, withdraw optional consents, or submit an account deletion request handled under our documented retention rules.",
  },
];
