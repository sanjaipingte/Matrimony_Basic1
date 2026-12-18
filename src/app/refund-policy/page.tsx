import type { Metadata } from "next";
import React from "react";
import { PolicyLayout } from "@/components/layout/PolicyLayout";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy",
  description:
    "Transparent cancellation, renewal, and refund policy framework for SAANJH Matrimony memberships and assisted matchmaking services.",
};

export default function RefundPolicyPage() {
  return (
    <PolicyLayout
      eyebrow="Refund & Cancellation Policy"
      title="Fair &amp; Transparent Billing Commitments"
      description="How renewals, cancellations, duplicate charges, and refund requests will be handled once online commerce launches."
      effectiveLabel="Pre-Launch Policy Framework (v1.0) — Final refund windows and tax/credit-note handling will be confirmed after business and tax/legal review prior to Phase 6 payment launch."
      sections={[
        {
          heading: "1. Pre-Launch Notice",
          paragraphs: [
            "SAANJH Matrimony is currently in Phase 1 (public website preview) and does not accept online payments yet. When paid memberships and assisted matchmaking launch in Phase 6, all prices, taxes, durations, and refund terms will be displayed clearly before checkout.",
          ],
        },
        {
          heading: "2. Self-Service Paid Memberships (e.g., SAANJH Premium)",
          paragraphs: [
            "Paid memberships will cover a fixed validity period (illustrative: 90 days) without silent auto-renewal. Upon expiry, accounts automatically revert to SAANJH Basic without deleting your profile or weakening your privacy settings.",
          ],
          bullets: [
            "You may cancel upcoming renewal preferences or pause/hide your profile at any time.",
            "Accidental duplicate payments or verified gateway capture errors will be refunded in full to the original payment source.",
            "Any cooling-off or prorated refund window for unused memberships will be finalized and stated explicitly on the checkout summary prior to payment.",
          ],
        },
        {
          heading: "3. Assisted Matchmaking Services (e.g., SAANJH Elite)",
          paragraphs: [
            "Assisted matchmaking involves dedicated human matchmaker allocation, intake review, and curated outreach. Cancellation prior to matchmaker onboarding/intake commencement will follow clearly stated pre-commencement refund terms; once active case work begins, refund eligibility will reflect actual service milestones as disclosed at purchase.",
          ],
        },
        {
          heading: "4. Payment Security & Disputes",
          paragraphs: [
            "All transactions will use an approved Indian payment gateway with server-side signature and idempotent webhook verification. SAANJH never stores debit/credit card numbers or CVV codes.",
            `To report a billing question or request cancellation assistance once commerce is live, contact ${SITE_CONFIG.contact.email} or call ${SITE_CONFIG.contact.phoneDisplay} (${SITE_CONFIG.contact.hours}).`,
          ],
        },
      ]}
    />
  );
}
