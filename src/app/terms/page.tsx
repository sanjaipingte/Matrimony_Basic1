import type { Metadata } from "next";
import React from "react";
import { PolicyLayout } from "@/components/layout/PolicyLayout";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms governing eligibility, honest profile representation, OTP scope, family delegation, and membership usage on SAANJH Matrimony.",
};

export default function TermsPage() {
  return (
    <PolicyLayout
      eyebrow="Terms of Service"
      title="Clear, Respectful Terms for Every Member"
      description="Foundational rules governing adult eligibility, honest conduct, platform limitations, and commercial services on SAANJH Matrimony."
      effectiveLabel="Pre-Launch Terms Framework (v1.0) — Subject to formal Indian legal review prior to commercial member onboarding."
      sections={[
        {
          heading: "1. Adult Eligibility & Intent",
          paragraphs: [
            "SAANJH Matrimony is strictly for eligible adults aged 18 years and older (and meeting applicable legal marriageable age requirements under Indian law) who are genuinely seeking marriage companionship, whether for first marriage or remarriage.",
          ],
        },
        {
          heading: "2. Honest Scope of OTP Verification",
          paragraphs: [
            "Phone and email OTP verification confirms only that an account holder controls the verified phone number or email channel. OTP verification does not constitute background screening, criminal checks, income verification, or legal identity confirmation.",
            "Members and families remain solely responsible for conducting independent verification and due diligence before making personal, financial, or matrimonial commitments.",
          ],
        },
        {
          heading: "3. Family-Managed Profiles",
          paragraphs: [
            "A parent, sibling, or trusted relative may assist with an adult's profile only through a separate family manager login and with the adult profile owner's explicit, revocable approval. Creating a profile for an adult without their knowledge or consent is strictly prohibited.",
          ],
        },
        {
          heading: "4. Commercial Plans & Assisted Matchmaking",
          paragraphs: [
            "SAANJH offers free self-service access alongside configurable paid memberships and optional assisted matchmaking. Paid plans enhance discovery allowances and human matchmaking support; they never guarantee a match, marriage, or bypass of another member's privacy and mutual-consent rules.",
            "All online payments will be processed through an approved Indian payment gateway. Applicable taxes, validity periods, and cancellation rules will be displayed before payment confirmation.",
          ],
        },
        {
          heading: "5. Prohibited Uses & Enforcement",
          paragraphs: [
            "Users must not impersonate others, scrape or harvest member data, solicit money or commercial promotions, harass members, or attempt to bypass privacy, block, or access-control boundaries. Violations may result in immediate profile suspension or account closure.",
          ],
        },
        {
          heading: "6. Business Disclosure & Contact",
          paragraphs: [
            `${SITE_CONFIG.workingBusinessDisclaimer} Questions regarding these terms may be sent to ${SITE_CONFIG.contact.email} during support hours (${SITE_CONFIG.contact.hours}).`,
          ],
        },
      ]}
    />
  );
}
