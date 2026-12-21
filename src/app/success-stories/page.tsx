import type { Metadata } from "next";
import React from "react";
import { CheckCircle2, HeartHandshake, ShieldCheck } from "lucide-react";
import { MARKETING_IMAGES } from "@/config/images";
import { SITE_CONFIG } from "@/config/site";
import { PageHero } from "@/components/ui/PageHero";
import { EditorialImage } from "@/components/ui/EditorialImage";
import { ButtonLink } from "@/components/ui/ButtonLink";

export const metadata: Metadata = {
  title: "Success Stories",
  description:
    "SAANJH Matrimony publishes genuine, permissioned couple stories only — never invented testimonials or stock portraits presented as real members.",
};

const STORY_STANDARDS = [
  "Published only after both partners provide explicit, recorded publication consent.",
  "Zero stock photography or AI portraits presented as actual SAANJH couples.",
  "Zero fabricated registration counts, marriage tallies, or synthetic reviews.",
  "Couples may update or withdraw permission to display their story at any time.",
];

export default function SuccessStoriesPage() {
  return (
    <>
      <PageHero
        eyebrow="Success Stories"
        title="Genuine &amp; Permissioned Stories Only"
        description="Real beginnings deserve complete honesty. SAANJH is preparing for its founding member launch — and we will publish couple stories here only when real SAANJH members choose to share them with recorded consent."
      />

      <section className="bg-white py-16 sm:py-22">
        <div className="saanjh-container">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="mx-auto w-full max-w-[280px] lg:col-span-5">
              <EditorialImage
                image={MARKETING_IMAGES.storiesGarlandCeremony}
                priority
                caption="Illustrative editorial photography — not actual SAANJH members"
              />
            </div>

            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-gold/45 bg-ivory px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-burgundy">
                <ShieldCheck className="h-4 w-4 text-gold-dark" aria-hidden="true" />
                Zero Fabricated Testimonials
              </div>

              <h2 className="font-heading text-3xl font-semibold text-burgundy sm:text-4xl">
                Our Founding Stories Are Yet to Be Written — By Real People
              </h2>

              <p className="text-base text-charcoal sm:text-lg leading-relaxed">
                Across the internet, it is all too common to see stock photos
                paired with invented quotes and inflated success counters. We
                believe a platform built on mutual consent must begin with
                honesty from day one.
              </p>

              <div className="rounded-3xl border border-gold/30 bg-ivory-light p-6">
                <h3 className="flex items-center gap-2 font-heading text-2xl font-semibold text-burgundy">
                  <HeartHandshake
                    className="h-5 w-5 text-gold-dark"
                    aria-hidden="true"
                  />
                  Our Publication Standard
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-charcoal-muted sm:text-base">
                  {STORY_STANDARDS.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2
                        aria-hidden="true"
                        className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-4 pt-2">
                <ButtonLink href={SITE_CONFIG.primaryCtaHref} variant="primary">
                  {SITE_CONFIG.primaryCtaLabel}
                </ButtonLink>
                <ButtonLink href="/about" variant="outline">
                  Read About SAANJH
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
