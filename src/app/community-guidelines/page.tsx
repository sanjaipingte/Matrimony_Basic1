import type { Metadata } from "next";
import React from "react";
import { PolicyLayout } from "@/components/layout/PolicyLayout";

export const metadata: Metadata = {
  title: "Community Guidelines",
  description:
    "Standards of dignity, honesty, mutual respect, and zero tolerance for harassment or fraud on SAANJH Matrimony.",
};

export default function CommunityGuidelinesPage() {
  return (
    <PolicyLayout
      eyebrow="Community Guidelines"
      title="A Welcoming Space Built on Mutual Respect"
      description="Every member and family representative on SAANJH agrees to uphold warmth, honesty, and respect for personal boundaries."
      effectiveLabel="Active Brand & Community Standard (v1.0)"
      sections={[
        {
          heading: "1. Respect Every Adult's Life Story",
          paragraphs: [
            "SAANJH welcomes adults across ages, backgrounds, first marriages, and remarriages. Communicate with courtesy whether you are accepting or declining an interest. Silence or a polite decline must always be respected without pressure.",
          ],
        },
        {
          heading: "2. Represent Yourself Honestly",
          paragraphs: [
            "Share accurate information about your age, marital status, city, education, and intentions. Only upload authentic photos of the adult profile owner; never impersonate another person or use misleading imagery.",
          ],
        },
        {
          heading: "3. Honour Privacy & Consent",
          paragraphs: [
            "Never screenshot, redistribute, or share another member's photos, bio, or contact details outside legitimate personal/family evaluation. Do not pressure anyone to move off-platform or bypass SAANJH's mutual contact-sharing process.",
          ],
        },
        {
          heading: "4. Zero Tolerance for Abuse, Solicitation & Fraud",
          paragraphs: [
            "The following behaviors lead to immediate moderation review, suspension, or permanent removal:",
          ],
          bullets: [
            "Abusive, discriminatory, threatening, or sexually explicit language or imagery.",
            "Requests for money, loans, gifts, cryptocurrency, investment schemes, or financial credentials.",
            "Commercial advertising, spam, matchmaking brokering without authorization, or automated scraping.",
            "Creating profiles for minors or for adults without their explicit knowledge and consent.",
          ],
        },
        {
          heading: "5. Reporting & Moderation",
          paragraphs: [
            "If you encounter behavior that violates these guidelines, use the Block and Report controls (available once member features launch) or escalate directly via our Grievance & Support page.",
          ],
        },
      ]}
    />
  );
}
