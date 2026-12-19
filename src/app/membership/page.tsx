import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { Check, Info, ShieldCheck } from "lucide-react";
import { COMMERCIAL_PLANS, PLAN_DISCLOSURES } from "@/config/plans";
import { MARKETING_IMAGES } from "@/config/images";
import { PageHero } from "@/components/ui/PageHero";
import { EditorialImage } from "@/components/ui/EditorialImage";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "Membership Plans",
  description:
    "Explore SAANJH Basic (free), SAANJH Premium, and SAANJH Elite assisted matchmaking plans with transparent illustrative pricing and privacy guarantees.",
};

const COMPARISON_ROWS = [
  {
    feature: "Adult Profile & OTP Channel Check",
    basic: "Included",
    premium: "Included",
    elite: "Included",
  },
  {
    feature: "Blurred Photos & Mutual Contact Consent",
    basic: "Always Protected",
    premium: "Always Protected",
    elite: "Always Protected",
  },
  {
    feature: "Search & Preference Recommendations",
    basic: "Limited Discovery",
    premium: "Advanced Filters & Recs",
    elite: "Advanced + Human Curation",
  },
  {
    feature: "Interest Allowance",
    basic: "Limited (Configurable)",
    premium: "Higher Limit (Configurable)",
    elite: "Higher Limit + Guided Intros",
  },
  {
    feature: "Expanded Profile Context After Mutual Acceptance",
    basic: "Standard",
    premium: "Expanded",
    elite: "Expanded + Matchmaker Brief",
  },
  {
    feature: "Dedicated Human Matchmaker",
    basic: "—",
    premium: "—",
    elite: "Assigned Case Matchmaker",
  },
  {
    feature: "Support Priority",
    basic: "Standard Support",
    premium: "Priority Support",
    elite: "Dedicated Case Support",
  },
];

export default function MembershipPage() {
  return (
    <>
      <PageHero
        eyebrow="Membership Plans"
        title="Honest Tiers Designed Around Your Comfort"
        description="Begin free with SAANJH Basic, or plan ahead for Premium self-service and Elite assisted matchmaking. Every tier enforces the same uncompromising privacy and mutual-consent standards."
      />

      {/* Illustrative Notice Banner */}
      <section className="border-b border-gold/30 bg-white py-5">
        <div className="saanjh-container">
          <div className="flex items-start gap-3 rounded-2xl border border-gold/45 bg-ivory p-4 text-sm text-charcoal sm:p-5">
            <Info
              className="mt-0.5 h-5 w-5 shrink-0 text-burgundy"
              aria-hidden="true"
            />
            <p className="leading-relaxed">
              <strong className="font-semibold text-burgundy">
                Illustrative Pre-Launch Pricing:
              </strong>{" "}
              {PLAN_DISCLOSURES.illustrativeNotice} Live production payment
              capture awaits final Razorpay live credentials; signed-in members
              can review configurable plans and sandbox checkout in{" "}
              <Link
                href="/billing"
                className="font-medium text-burgundy underline underline-offset-4"
              >
                Billing
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      {/* Plan Cards */}
      <section className="bg-ivory-light py-16 sm:py-20">
        <div className="saanjh-container">
          <div className="grid gap-7 lg:grid-cols-3">
            {COMMERCIAL_PLANS.map((plan) => (
              <article
                key={plan.planCode}
                className={`flex flex-col rounded-3xl border p-7 sm:p-8 ${
                  plan.highlighted
                    ? "border-burgundy bg-burgundy text-ivory shadow-xl"
                    : "border-gold/35 bg-white text-charcoal shadow-xs"
                }`}
              >
                <span
                  className={`w-fit rounded-full px-3.5 py-1 text-xs font-semibold uppercase tracking-wider ${
                    plan.highlighted
                      ? "bg-gold/25 text-gold-light"
                      : "bg-ivory text-gold-dark"
                  }`}
                >
                  {plan.tierBadge}
                </span>

                <h2
                  className={`mt-5 font-heading text-3xl font-semibold ${
                    plan.highlighted ? "text-white" : "text-burgundy"
                  }`}
                >
                  {plan.planName}
                </h2>

                <div className="mt-3 flex flex-wrap items-baseline gap-2">
                  <span
                    className={`font-display text-4xl font-semibold ${
                      plan.highlighted ? "text-gold-light" : "text-burgundy"
                    }`}
                  >
                    {plan.priceDisplay}
                  </span>
                  <span
                    className={`text-sm ${
                      plan.highlighted ? "text-ivory/80" : "text-charcoal-muted"
                    }`}
                  >
                    {plan.durationLabel}
                  </span>
                </div>

                {plan.isIllustrative ? (
                  <p
                    className={`mt-1 text-xs ${
                      plan.highlighted ? "text-gold-light/90" : "text-gold-dark"
                    }`}
                  >
                    Illustrative figure · Taxes shown transparently at checkout
                  </p>
                ) : null}

                <p
                  className={`mt-4 text-sm sm:text-base ${
                    plan.highlighted ? "text-ivory/90" : "text-charcoal-muted"
                  }`}
                >
                  {plan.summary}
                </p>

                <ul className="mt-6 flex-1 space-y-3 text-sm sm:text-base">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <Check
                        aria-hidden="true"
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          plan.highlighted ? "text-gold-light" : "text-gold-dark"
                        }`}
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <div
                  className={`mt-6 rounded-2xl p-4 text-xs leading-relaxed ${
                    plan.highlighted
                      ? "bg-burgundy-dark/70 text-ivory/90"
                      : "bg-ivory-light text-charcoal-muted"
                  }`}
                >
                  <strong className="block font-semibold mb-1">
                    Privacy Rule:
                  </strong>
                  {plan.privacyNote}
                </div>

                <div className="mt-6">
                  <ButtonLink
                    href={
                      plan.planCode === "ELITE_3M"
                        ? "/assisted-matchmaking"
                        : "/get-started"
                    }
                    variant={plan.highlighted ? "secondary" : "primary"}
                    className="w-full"
                  >
                    {plan.planCode === "BASIC"
                      ? "Preview Free Profile Launch"
                      : plan.planCode === "ELITE_3M"
                        ? "Explore Assisted Matchmaking"
                        : "Register Pre-Launch Interest"}
                  </ButtonLink>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Accessible Comparison Table */}
      <section className="bg-white py-16 sm:py-20">
        <div className="saanjh-container">
          <SectionHeading
            eyebrow="Side-by-Side Overview"
            title="Compare What Changes — And What Never Changes"
            description="Privacy, safety tools, and mutual contact-sharing rules protect every member equally, regardless of tier."
          />

          <div className="mt-10 overflow-x-auto rounded-2xl border border-gold/30">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm sm:text-base">
              <thead className="bg-ivory text-burgundy">
                <tr>
                  <th scope="col" className="px-5 py-4 font-semibold">
                    Capability
                  </th>
                  <th scope="col" className="px-5 py-4 font-semibold">
                    SAANJH Basic
                  </th>
                  <th scope="col" className="px-5 py-4 font-semibold">
                    SAANJH Premium
                  </th>
                  <th scope="col" className="px-5 py-4 font-semibold">
                    SAANJH Elite
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gold/20 bg-white">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.feature} className="hover:bg-ivory-light/60">
                    <th
                      scope="row"
                      className="px-5 py-4 font-medium text-charcoal"
                    >
                      {row.feature}
                    </th>
                    <td className="px-5 py-4 text-charcoal-muted">{row.basic}</td>
                    <td className="px-5 py-4 font-medium text-burgundy">
                      {row.premium}
                    </td>
                    <td className="px-5 py-4 font-medium text-burgundy">
                      {row.elite}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Commercial Disclosures */}
      <section className="border-t border-gold/25 bg-ivory py-16 sm:py-20">
        <div className="saanjh-container">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-8">
              <SectionHeading
                eyebrow="Commercial Clarity"
                title="Taxes, Validity, Renewal &amp; Refund Terms"
              />
              <dl className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-gold/30 bg-white p-5">
                  <dt className="flex items-center gap-2 font-semibold text-burgundy">
                    <ShieldCheck className="h-4 w-4 text-gold-dark" aria-hidden="true" />
                    Taxes &amp; Receipts
                  </dt>
                  <dd className="mt-2 text-sm text-charcoal-muted">
                    {PLAN_DISCLOSURES.taxes}
                  </dd>
                </div>
                <div className="rounded-2xl border border-gold/30 bg-white p-5">
                  <dt className="flex items-center gap-2 font-semibold text-burgundy">
                    <ShieldCheck className="h-4 w-4 text-gold-dark" aria-hidden="true" />
                    Validity &amp; Renewal
                  </dt>
                  <dd className="mt-2 text-sm text-charcoal-muted">
                    {PLAN_DISCLOSURES.renewal}
                  </dd>
                </div>
                <div className="rounded-2xl border border-gold/30 bg-white p-5">
                  <dt className="flex items-center gap-2 font-semibold text-burgundy">
                    <ShieldCheck className="h-4 w-4 text-gold-dark" aria-hidden="true" />
                    Secure Indian Online Payments
                  </dt>
                  <dd className="mt-2 text-sm text-charcoal-muted">
                    {PLAN_DISCLOSURES.payments}
                  </dd>
                </div>
                <div className="rounded-2xl border border-gold/30 bg-white p-5">
                  <dt className="flex items-center gap-2 font-semibold text-burgundy">
                    <ShieldCheck className="h-4 w-4 text-gold-dark" aria-hidden="true" />
                    Cancellation &amp; Refunds
                  </dt>
                  <dd className="mt-2 text-sm text-charcoal-muted">
                    {PLAN_DISCLOSURES.cancellationAndRefund}
                  </dd>
                </div>
              </dl>
              <div className="pt-2">
                <ButtonLink href="/refund-policy" variant="outline">
                  Read Refund &amp; Cancellation Policy
                </ButtonLink>
              </div>
            </div>

            <div className="mx-auto w-full max-w-[260px] lg:col-span-4">
              <EditorialImage
                image={MARKETING_IMAGES.membershipRings}
                caption="Thoughtful, transparent membership"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
