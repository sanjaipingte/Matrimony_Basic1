import type { Metadata } from "next";
import React from "react";
import { PolicyLayout } from "@/components/layout/PolicyLayout";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How SAANJH Matrimony separates public and private data, protects member photos, enforces mutual contact consent, and respects data deletion and consent withdrawal.",
};

export default function PrivacyPolicyPage() {
  return (
    <PolicyLayout
      eyebrow="Privacy Policy"
      title="Your Profile. Your Privacy. Your Decision."
      description="Plain-language privacy commitments governing how SAANJH Matrimony collects, isolates, protects, and deletes personal data."
      effectiveLabel="Pre-Launch Policy Framework (v1.0) — Subject to formal legal review before commercial onboarding."
      sections={[
        {
          heading: "1. Privacy-First Data Separation",
          paragraphs: [
            "SAANJH Matrimony separates limited, searchable profile attributes (such as display name, calculated age, city/state, marital status, education, and preferences) from private personal details (phone number, email address, exact date of birth, exact residential address, and private family notes).",
            "Private personal details are never returned to unauthenticated visitors, public search engines, or unauthorized members.",
          ],
        },
        {
          heading: "2. Data Minimization & No Default Aadhaar Collection",
          paragraphs: [
            "We collect only the information necessary to operate a respectful matchmaking service. SAANJH does not collect Aadhaar numbers or high-risk government identity documents by default.",
            "Phone and email OTP verification is used solely to confirm control of the communication channel and prevent automated abuse — never stored or logged in plaintext.",
          ],
        },
        {
          heading: "3. Photos & Private Media Storage",
          paragraphs: [
            "Member profile photos are stored in private, access-controlled storage buckets rather than public folders. By default, registered eligible members see blurred teaser previews. Full photo viewing follows each member's explicit privacy settings and authorized short-lived signed links.",
          ],
        },
        {
          heading: "4. Mutual Consent for Contact Sharing",
          paragraphs: [
            "Accepting an interest does not grant access to your phone number or email address. Contact exchange occurs only through a separate contact-sharing request in which both members explicitly approve the exact fields to be disclosed.",
          ],
          bullets: [
            "Only exact mutually approved fields are shared.",
            "Every consent grant or withdrawal is recorded with timestamp and scope.",
            "Revoking consent immediately prevents future access to your contact details through SAANJH.",
          ],
        },
        {
          heading: "5. Family Manager Delegation & Staff Access Boundaries",
          paragraphs: [
            "If an adult member chooses to invite a family manager, that family member uses a separate account with granular permissions approved by the adult and revocable at any time. Family managers cannot approve contact sharing unless separately delegated.",
            "Inside SAANJH, dedicated matchmakers access only assigned customer cases, and support agents cannot view private contact fields or private profile notes by default. Privileged staff actions are logged in audit records.",
          ],
        },
        {
          heading: "6. Your Rights: Correction, Withdrawal & Account Deletion",
          paragraphs: [
            `You may request correction of inaccurate information, pause or hide your profile, withdraw optional consents, or submit an account deletion request handled under documented retention rules. For privacy enquiries, contact ${SITE_CONFIG.contact.email}.`,
          ],
        },
      ]}
    />
  );
}
