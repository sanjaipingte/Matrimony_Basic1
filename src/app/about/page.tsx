import type { Metadata } from "next";
import React from "react";
import { Compass, Heart, Lock, ShieldCheck } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { MARKETING_IMAGES } from "@/config/images";
import { PageHero } from "@/components/ui/PageHero";
import { EditorialImage } from "@/components/ui/EditorialImage";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "About SAANJH",
  description:
    "Discover the values behind SAANJH Matrimony — a warm, inclusive, privacy-first matchmaking experience designed for all eligible adults.",
};

const CORE_VALUES = [
  {
    icon: Lock,
    title: "Privacy Built Into the Architecture",
    body: "Privacy is not an optional toggle hidden in settings. Private contact information is stored separately from searchable profile fields and released only after explicit mutual consent.",
  },
  {
    icon: Heart,
    title: "Inclusive Across Every Adult Stage",
    body: "Marriage means different things at 26, 38, and 58. SAANJH welcomes eligible adults exploring first marriage or remarriage without stigma, pressure, or cluttered interfaces.",
  },
  {
    icon: Compass,
    title: "Dignified Family Participation",
    body: "Indian matchmaking often involves caring families. SAANJH honours family warmth while ensuring the adult profile owner remains in control through separate logins, granular rights, and instant revocation.",
  },
  {
    icon: ShieldCheck,
    title: "Truthfulness Over Hype",
    body: "We never invent success counts, display stock models as real couples, or overstate what OTP verification proves. Trust grows when platforms are honest about both strengths and limits.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About SAANJH Matrimony"
        title="Named for the Warmth and Calm of Evening Light"
        description="SAANJH is designed to restore grace, clarity, and personal consent to modern Indian matchmaking — welcoming eligible adults across first marriage and remarriage."
      />

      <section className="bg-white py-16 sm:py-22">
        <div className="saanjh-container">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-7">
              <SectionHeading
                eyebrow="Why SAANJH Exists"
                title="Matchmaking Should Never Cost You Your Privacy"
              />
              <p className="text-base text-charcoal sm:text-lg leading-relaxed">
                Many adults and families hesitate to join traditional
                matrimonial portals because they worry about unsolicited phone
                calls, public photo misuse, confusing pricing, or feeling rushed
                by noisy dashboards.
              </p>
              <p className="text-base text-charcoal-muted sm:text-lg leading-relaxed">
                SAANJH Matrimony was conceived in {SITE_CONFIG.contact.city} with
                a simpler promise:{" "}
                <strong className="font-semibold text-burgundy">
                  {SITE_CONFIG.promise}
                </strong>{" "}
                You decide how much to share, whether family members may assist
                you, when photos become clear, and which exact contact details
                are ever exchanged.
              </p>
              <p className="text-base text-charcoal-muted sm:text-lg leading-relaxed">
                Whether you prefer self-service discovery or the personal care
                of a dedicated human matchmaker, our experience is built to feel
                comfortable for younger adults, mid-career professionals, and
                senior members alike.
              </p>
            </div>

            <div className="mx-auto grid max-w-md grid-cols-2 gap-4 lg:col-span-5">
              <EditorialImage
                image={MARKETING_IMAGES.aboutDuskCouple}
                caption="Calm dusk companionship"
              />
              <div className="pt-8">
                <EditorialImage
                  image={MARKETING_IMAGES.aboutFloralAisle}
                  caption="Illustrative editorial imagery"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-gold/25 bg-ivory py-16 sm:py-22">
        <div className="saanjh-container">
          <SectionHeading
            eyebrow="What Guides Us"
            title="Four Commitments That Never Bend"
            align="center"
          />

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {CORE_VALUES.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="rounded-3xl border border-gold/30 bg-white p-7 shadow-2xs"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-ivory text-burgundy">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 font-heading text-2xl font-semibold text-burgundy">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-charcoal-muted sm:text-base leading-relaxed">
                    {item.body}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-white py-14 sm:py-18">
        <div className="saanjh-container">
          <div className="rounded-3xl border border-gold/30 bg-ivory-light p-7 sm:p-10">
            <h2 className="font-heading text-2xl font-semibold text-burgundy sm:text-3xl">
              Transparency &amp; Business Disclosure
            </h2>
            <p className="mt-3 text-sm text-charcoal-muted sm:text-base leading-relaxed">
              SAANJH Matrimony is operated from {SITE_CONFIG.contact.city}.{" "}
              {SITE_CONFIG.workingBusinessDisclaimer} Our platform is being
              built in transparent, security-reviewed phases so member privacy
              controls and database security are verified before real personal
              profiles are onboarded.
            </p>
            <div className="mt-6 flex flex-wrap gap-4">
              <ButtonLink href="/how-it-works" variant="primary">
                See How SAANJH Works
              </ButtonLink>
              <ButtonLink href="/contact" variant="outline">
                Contact Our Support Desk
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
