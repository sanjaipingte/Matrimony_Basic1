import type { Metadata } from "next";
import React from "react";
import { AlertTriangle, Ban, EyeOff, Lock, ShieldCheck } from "lucide-react";
import { SAFETY_FAQS } from "@/config/faqs";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FaqAccordion } from "@/components/ui/FaqAccordion";
import { ButtonLink } from "@/components/ui/ButtonLink";

export const metadata: Metadata = {
  title: "Safety Centre & FAQs",
  description:
    "Learn how SAANJH Matrimony protects member privacy, enforces mutual contact consent, limits OTP claims honestly, and supports blocking, reporting, and grievances.",
};

const SAFETY_TIPS = [
  {
    icon: Lock,
    title: "Take Your Time Before Sharing Contact Details",
    body: "Use mutual interest acceptance to learn more first. Share only the exact contact field you feel comfortable releasing — you can approve email before phone.",
  },
  {
    icon: AlertTriangle,
    title: "Never Send Money or Financial Information",
    body: "Legitimate prospective matches will never ask for emergency transfers, loans, investment tips, OTP codes, or bank/Aadhaar details. Report any financial request immediately.",
  },
  {
    icon: EyeOff,
    title: "Meet in Public Places & Inform Family",
    body: "When meeting in person for the first time, choose a well-lit public venue, arrange your own transport, and let a trusted friend or family member know your schedule.",
  },
  {
    icon: Ban,
    title: "Use Block, Report & Support Without Hesitation",
    body: "If any interaction feels disrespectful or suspicious, block the profile right away and report the concern so our moderation and grievance team can act.",
  },
];

export default function SafetyPage() {
  return (
    <>
      <PageHero
        eyebrow="Safety Centre & FAQs"
        title="Clear Rules, Honest Boundaries &amp; Practical Protection"
        description="Your safety matters more than speed. Review how SAANJH's privacy controls work, what OTP verification does and does not prove, and how to stay safe while getting to know someone."
      />

      <section className="bg-white py-16 sm:py-20">
        <div className="saanjh-container">
          <SectionHeading
            eyebrow="Practical Guidance"
            title="Smart Safety Habits for Every Member &amp; Family"
          />

          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {SAFETY_TIPS.map((tip) => {
              const Icon = tip.icon;
              return (
                <article
                  key={tip.title}
                  className="rounded-2xl border border-gold/30 bg-ivory-light/70 p-6"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-burgundy text-gold-light">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-heading text-2xl font-semibold text-burgundy">
                    {tip.title}
                  </h3>
                  <p className="mt-2 text-sm text-charcoal-muted sm:text-base leading-relaxed">
                    {tip.body}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-y border-gold/25 bg-ivory py-16 sm:py-22">
        <div className="saanjh-container">
          <SectionHeading
            eyebrow="Frequently Asked Questions"
            title="Answers About Privacy, Verification &amp; Delegation"
            description="Filter by topic or expand any question below."
          />

          <div className="mt-10">
            <FaqAccordion items={SAFETY_FAQS} />
          </div>
        </div>
      </section>

      <section className="bg-white py-14 sm:py-18">
        <div className="saanjh-container">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-gold/35 bg-burgundy p-7 text-ivory sm:flex-row sm:items-center sm:p-10">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-gold-light">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                <span className="text-xs font-semibold uppercase tracking-[0.2em]">
                  Need Help or Escalation?
                </span>
              </div>
              <h2 className="mt-2 font-heading text-3xl font-semibold text-white">
                Our Support &amp; Grievance Desk Is Here to Listen
              </h2>
              <p className="mt-2 text-sm text-ivory/85 sm:text-base">
                Have a privacy question, safety concern, or feedback on our
                policies? Reach out directly during Pune business hours.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/grievance" variant="secondary">
                Grievance &amp; Support
              </ButtonLink>
              <ButtonLink href="/contact" variant="outline">
                Contact Us
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
