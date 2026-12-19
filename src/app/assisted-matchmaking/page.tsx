import type { Metadata } from "next";
import React from "react";
import {
  CalendarCheck,
  ClipboardList,
  Handshake,
  Lock,
  MessageSquareHeart,
  UserCheck,
} from "lucide-react";
import { MARKETING_IMAGES } from "@/config/images";
import { PLAN_DISCLOSURES } from "@/config/plans";
import { SITE_CONFIG } from "@/config/site";
import { PageHero } from "@/components/ui/PageHero";
import { EditorialImage } from "@/components/ui/EditorialImage";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "Assisted Matchmaking",
  description:
    "Discover SAANJH Elite Assisted Matchmaking — a dedicated human matchmaker, curated introductions, structured follow-ups, and strict case-only privacy.",
};

const ASSISTED_STEPS = [
  {
    icon: ClipboardList,
    title: "1. Personal Intake & Value Alignment",
    description:
      "We begin with a respectful intake covering your lifestyle, life stage (first marriage or remarriage), family expectations, and non-negotiables.",
  },
  {
    icon: UserCheck,
    title: "2. Dedicated Matchmaker Assignment",
    description:
      "One assigned human matchmaker oversees your case. Under least-privilege controls, matchmakers can view only cases explicitly assigned to them.",
  },
  {
    icon: MessageSquareHeart,
    title: "3. Curated, Explained Recommendations",
    description:
      "Instead of overwhelming lists, you receive thoughtful recommendations with clear explanations of why each profile aligns with your preferences.",
  },
  {
    icon: Handshake,
    title: "4. Guided Introductions With Mutual Consent",
    description:
      "When both sides express interest, your matchmaker coordinates introductions — while personal contact exchange still requires explicit mutual approval.",
  },
  {
    icon: CalendarCheck,
    title: "5. Courteous Follow-Ups & Refinement",
    description:
      "After each conversation or consideration, your matchmaker gathers feedback calmly to refine upcoming matches throughout your service term.",
  },
];

export default function AssistedMatchmakingPage() {
  return (
    <>
      <PageHero
        eyebrow="SAANJH Elite — Assisted Matchmaking"
        title="Human Understanding, Backed by Modern Privacy"
        description="For adults and families who prefer thoughtful personal curation over self-guided searching, SAANJH Assisted Matchmaking pairs dedicated human care with strict mutual-consent safeguards."
      >
        <div className="flex flex-wrap gap-4">
          <ButtonLink href="/contact" variant="primary">
            Enquire About Assisted Matchmaking
          </ButtonLink>
          <ButtonLink href="/membership" variant="outline">
            Compare With Basic &amp; Premium
          </ButtonLink>
        </div>
      </PageHero>

      <section className="bg-white py-16 sm:py-22">
        <div className="saanjh-container">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <SectionHeading
                eyebrow="How Assisted Care Works"
                title="Five Steps of Respectful Personal Curation"
                description="Every assisted case follows a documented workflow with clear scope, transparent milestones, and zero high-pressure sales tactics."
              />

              <div className="space-y-4">
                {ASSISTED_STEPS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <article
                      key={item.title}
                      className="flex items-start gap-4 rounded-2xl border border-gold/25 bg-ivory-light/70 p-5"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-burgundy text-gold-light">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="font-heading text-xl font-semibold text-burgundy sm:text-2xl">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 text-sm text-charcoal-muted sm:text-base">
                          {item.description}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            <div className="space-y-6 lg:col-span-5">
              <div className="mx-auto grid max-w-md grid-cols-2 gap-4">
                <EditorialImage image={MARKETING_IMAGES.assistedEveningArch} />
                <div className="pt-8">
                  <EditorialImage image={MARKETING_IMAGES.assistedLantern} />
                </div>
              </div>

              <div className="rounded-3xl border border-gold/35 bg-ivory p-6">
                <div className="flex items-center gap-2 text-burgundy">
                  <Lock className="h-5 w-5 text-gold-dark" aria-hidden="true" />
                  <h3 className="font-heading text-2xl font-semibold">
                    Illustrative Tier Overview
                  </h3>
                </div>
                <p className="mt-3 text-sm text-charcoal sm:text-base">
                  <strong>SAANJH Elite:</strong> Illustrative{" "}
                  <span className="font-semibold text-burgundy">
                    ₹4,999 / 3 months
                  </span>{" "}
                  (includes all Premium self-service features plus dedicated
                  matchmaker guidance).
                </p>
                <p className="mt-2 text-xs text-charcoal-muted leading-relaxed">
                  {PLAN_DISCLOSURES.illustrativeNotice}
                </p>
                <div className="mt-5 flex flex-col gap-3">
                  <ButtonLink
                    href={SITE_CONFIG.contact.whatsappHref}
                    variant="primary"
                    external
                    className="w-full"
                  >
                    Message Support on WhatsApp
                  </ButtonLink>
                  <ButtonLink href="/contact" variant="outline" className="w-full">
                    View Support Desk Hours
                  </ButtonLink>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
