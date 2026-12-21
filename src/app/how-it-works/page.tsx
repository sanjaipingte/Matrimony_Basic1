import type { Metadata } from "next";
import React from "react";
import {
  CheckCircle2,
  EyeOff,
  FileCheck2,
  KeyRound,
  Send,
  ShieldAlert,
  UserCog,
} from "lucide-react";
import { MARKETING_IMAGES } from "@/config/images";
import { SITE_CONFIG } from "@/config/site";
import { PageHero } from "@/components/ui/PageHero";
import { EditorialImage } from "@/components/ui/EditorialImage";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "Understand every step of SAANJH Matrimony — OTP channel verification, blurred photos, mutual interests, separate contact-sharing consent, and revocable family delegation.",
};

const WORKFLOW_STEPS = [
  {
    number: "Step 01",
    icon: KeyRound,
    title: "Adult Registration & OTP Channel Check",
    summary:
      "Confirm adult eligibility (18+), accept transparent Terms & Privacy consent, and complete expiring, rate-limited phone/email OTP verification.",
    details: [
      "Unverified accounts cannot publish a profile.",
      "OTP confirms channel control only — SAANJH never claims OTP proves legal identity.",
      "Aadhaar and high-risk identity documents are not collected by default.",
    ],
  },
  {
    number: "Step 02",
    icon: EyeOff,
    title: "Private-First Profile & Blurred Photo Defaults",
    summary:
      "Complete your preferences and profile story while your phone, email, exact date of birth, and address remain isolated in a restricted private layer.",
    details: [
      "Only calculated age and approved limited fields are discoverable by registered members.",
      "Photos reside in private storage with blurred teaser previews by default.",
      "Pause, hide, or request deletion of your profile at any stage.",
    ],
  },
  {
    number: "Step 03",
    icon: Send,
    title: "Mindful Discovery & Interest Lifecycle",
    summary:
      "Browse preference-based recommendations and server-filtered profiles. Send, accept, decline, or withdraw interests without pressure.",
    details: [
      "Hidden, paused, or blocked profiles never appear in discovery.",
      "Accepting an interest indicates mutual curiosity — it does NOT share your phone number or email.",
    ],
  },
  {
    number: "Step 04",
    icon: FileCheck2,
    title: "Separate Mutual Contact-Sharing Request",
    summary:
      "When both sides wish to speak directly, one member submits a contact-sharing request specifying exact fields (for example, email only or phone + email).",
    details: [
      "The recipient explicitly approves or declines each requested field.",
      "Only mutually approved fields are ever returned by the server.",
      "Every approval is recorded in your consent history and can be revoked to stop future platform access.",
    ],
  },
  {
    number: "Step 05",
    icon: UserCog,
    title: "Optional Family Manager Delegation",
    summary:
      "Prefer a parent, sibling, or trusted relative to help manage your profile? They sign in through their own separate account — never your password.",
    details: [
      "Requires explicit approval by the adult profile owner before activation.",
      "Granular permissions let you choose what they can edit or manage.",
      "Family managers cannot approve contact sharing unless you separately delegate that exact authority, and revocation takes effect immediately.",
    ],
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <PageHero
        eyebrow="How SAANJH Works"
        title="Consent at Every Doorway"
        description="Explore the five-step journey built to protect your privacy, keep families respectfully involved, and ensure contact information is shared only when both adults explicitly agree."
      >
        <ButtonLink href={SITE_CONFIG.primaryCtaHref} variant="primary">
          {SITE_CONFIG.primaryCtaLabel}
        </ButtonLink>
      </PageHero>

      <section className="bg-white py-16 sm:py-22">
        <div className="saanjh-container">
          <div className="grid items-start gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-8">
              {WORKFLOW_STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <article
                    key={step.number}
                    className="rounded-3xl border border-gold/30 bg-ivory-light/70 p-6 sm:p-8"
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-burgundy text-gold-light">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-dark">
                          {step.number}
                        </p>
                        <h2 className="font-heading text-2xl font-semibold text-burgundy sm:text-3xl">
                          {step.title}
                        </h2>
                      </div>
                    </div>

                    <p className="mt-4 text-base text-charcoal leading-relaxed">
                      {step.summary}
                    </p>

                    <ul className="mt-4 space-y-2 border-t border-gold/25 pt-4 text-sm text-charcoal-muted sm:text-base">
                      {step.details.map((detail) => (
                        <li key={detail} className="flex items-start gap-2.5">
                          <CheckCircle2
                            aria-hidden="true"
                            className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark"
                          />
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </div>

            <aside className="space-y-6 lg:sticky lg:top-28 lg:col-span-4">
              <div className="mx-auto max-w-[280px]">
                <EditorialImage
                  image={MARKETING_IMAGES.howItWorksDiscovery}
                  priority
                  caption="Illustrative editorial photography"
                />
              </div>

              <div className="rounded-3xl border border-burgundy/25 bg-burgundy p-6 text-ivory">
                <div className="flex items-center gap-2.5 text-gold-light">
                  <ShieldAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <h3 className="font-heading text-2xl font-semibold text-white">
                    Key Distinction
                  </h3>
                </div>
                <p className="mt-3 text-sm text-ivory/90 leading-relaxed">
                  <strong>Interest Acceptance ≠ Contact Sharing.</strong> On
                  SAANJH, saying “yes” to an interest opens mutual consideration
                  only. Sharing phone numbers or email always requires a
                  separate, field-specific approval by both sides.
                </p>
                <div className="mt-5">
                  <ButtonLink
                    href="/safety"
                    variant="secondary"
                    className="w-full"
                  >
                    Read Safety FAQs
                  </ButtonLink>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="border-t border-gold/25 bg-ivory py-14 sm:py-18">
        <div className="saanjh-container text-center">
          <SectionHeading
            eyebrow="Choose Your Pace"
            title="Self-Service or Dedicated Human Matchmaking"
            description="Compare our free Basic plan, illustrative Premium membership, and human-assisted Elite tier."
            align="center"
          />
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <ButtonLink href="/membership" variant="primary">
              Compare Membership Plans
            </ButtonLink>
            <ButtonLink href="/assisted-matchmaking" variant="outline">
              Explore Assisted Matchmaking
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
