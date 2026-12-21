import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  EyeOff,
  HeartHandshake,
  Lock,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
} from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { MARKETING_IMAGES } from "@/config/images";
import { COMMERCIAL_PLANS, PLAN_DISCLOSURES } from "@/config/plans";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { EditorialImage } from "@/components/ui/EditorialImage";
import { SectionHeading } from "@/components/ui/SectionHeading";

const PRIVACY_PILLARS = [
  {
    icon: Lock,
    title: "Mutual Contact Consent",
    description:
      "Accepting an interest never reveals your phone or email. Contact details unlock only after both members explicitly approve exact fields.",
  },
  {
    icon: EyeOff,
    title: "Blurred Photos by Default",
    description:
      "Your photos stay in private storage — never public search engines — with blurred teaser previews until you approve reveal.",
  },
  {
    icon: Users,
    title: "Family Support, Adult Control",
    description:
      "Invite parents or siblings with their own login and granular permissions. You stay the decision-maker and can revoke access anytime.",
  },
  {
    icon: ShieldCheck,
    title: "Honest Safety Boundaries",
    description:
      "OTP checks channel control only (not legal identity), no Aadhaar is collected by default, and block/report tools protect every member.",
  },
];

const JOURNEY_STEPS = [
  {
    step: "01",
    title: "Create Your Adult Profile",
    text: "Confirm adult eligibility (18+), verify your email or phone channel via OTP, and build an unhurried self-managed or family-assisted profile.",
  },
  {
    step: "02",
    title: "Explore With Respect",
    text: "Discover preference-aligned profiles showing limited searchable details and blurred photo previews — never private contact fields.",
  },
  {
    step: "03",
    title: "Express Mutual Interest",
    text: "Send, accept, or gently decline interests at your own pace. Accepting an interest opens deeper context without exposing personal numbers.",
  },
  {
    step: "04",
    title: "Approve Contact Exchange",
    text: "When both sides feel ready, request and approve exact fields (such as phone or email) with full consent history and revocation controls.",
  },
];

export default function HomePage() {
  return (
    <>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-gold/25 bg-gradient-to-b from-ivory via-ivory-light to-ivory-light py-14 sm:py-20 lg:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-gold/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-burgundy/5 blur-3xl"
        />

        <div className="saanjh-container relative">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-gold/45 bg-white/85 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-burgundy shadow-2xs">
                <Sparkles className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
                {SITE_CONFIG.promise}
              </div>

              <h1 className="mt-6 font-heading text-4xl font-semibold tracking-tight text-burgundy sm:text-5xl lg:text-6xl">
                {SITE_CONFIG.homepageHeadline}
              </h1>

              <p className="mt-5 max-w-xl text-base text-charcoal sm:text-lg leading-relaxed">
                {SITE_CONFIG.homepageSubheadline}
              </p>

              <p className="mt-3 font-display text-xl italic text-burgundy-soft">
                {SITE_CONFIG.tagline}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <ButtonLink
                  href={SITE_CONFIG.primaryCtaHref}
                  variant="primary"
                  size="lg"
                >
                  {SITE_CONFIG.primaryCtaLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
                <ButtonLink href="/how-it-works" variant="outline" size="lg">
                  How Privacy Works
                </ButtonLink>
              </div>

              <dl className="mt-9 grid grid-cols-1 gap-4 border-t border-gold/30 pt-6 sm:grid-cols-3">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-gold-dark">
                    Inclusive by Design
                  </dt>
                  <dd className="mt-1 text-sm text-charcoal">
                    First marriage &amp; remarriage for all eligible adults
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-gold-dark">
                    Hybrid Care
                  </dt>
                  <dd className="mt-1 text-sm text-charcoal">
                    Free self-service, memberships &amp; human matchmakers
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-gold-dark">
                    Zero Surprises
                  </dt>
                  <dd className="mt-1 text-sm text-charcoal">
                    Exact-field mutual consent before contact sharing
                  </dd>
                </div>
              </dl>
            </div>

            {/* Editorial Portrait Composition sized near native proportions */}
            <div className="lg:col-span-6">
              <div className="mx-auto grid max-w-lg grid-cols-2 items-center gap-4 sm:gap-6">
                <div className="space-y-4">
                  <EditorialImage
                    image={MARKETING_IMAGES.heroCouple}
                    priority
                    className="w-full"
                    caption="Illustrative editorial photography"
                  />
                </div>
                <div className="space-y-4 pt-6 sm:pt-12">
                  <EditorialImage
                    image={MARKETING_IMAGES.heroHands}
                    priority
                    className="w-full"
                  />
                  <div className="rounded-2xl border border-gold/35 bg-white/95 p-4 shadow-sm">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-dark">
                      Privacy Default
                    </p>
                    <p className="mt-1 text-sm font-medium text-burgundy">
                      Phone &amp; email stay hidden until both people say yes.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Four Privacy Pillars */}
      <section className="bg-white py-16 sm:py-20">
        <div className="saanjh-container">
          <SectionHeading
            eyebrow="Our Privacy Architecture"
            title={SITE_CONFIG.promise}
            description="Every workflow inside SAANJH is designed from the ground up to protect dignity, personal boundaries, and informed choice."
            align="center"
          />

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PRIVACY_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <article
                  key={pillar.title}
                  className="flex flex-col rounded-2xl border border-gold/25 bg-ivory-light/70 p-6 transition-shadow hover:shadow-md"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-burgundy text-gold-light">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 font-heading text-2xl font-semibold text-burgundy">
                    {pillar.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-charcoal-muted sm:text-base leading-relaxed">
                    {pillar.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <div className="saanjh-hairline" />

      {/* Inclusive Adults & Family Delegation Section */}
      <section className="bg-ivory-light py-16 sm:py-24">
        <div className="saanjh-container">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="mx-auto w-full max-w-[290px] lg:col-span-5">
              <EditorialImage
                image={MARKETING_IMAGES.homeCompanionshipWalk}
                caption="Illustrative photography — not actual members"
              />
            </div>

            <div className="lg:col-span-7">
              <SectionHeading
                eyebrow="Thoughtfully Inclusive"
                title="Built for Every Chapter of Adult Life"
                description="Whether you are beginning a first marriage in your twenties, building a new partnership after divorce or bereavement, or seeking steady companionship later in life, SAANJH is crafted to feel calm, dignified, and legible."
              />

              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                <div className="rounded-2xl border border-gold/30 bg-white p-5">
                  <div className="flex items-center gap-2.5 text-burgundy">
                    <UserCheck className="h-5 w-5 text-gold-dark" aria-hidden="true" />
                    <h3 className="font-heading text-xl font-semibold">
                      Individual Profiles
                    </h3>
                  </div>
                  <p className="mt-2 text-sm text-charcoal-muted sm:text-base">
                    Manage your own preferences, blurred photos, interests, and
                    contact decisions directly with clear, unhurried controls.
                  </p>
                </div>

                <div className="rounded-2xl border border-gold/30 bg-white p-5">
                  <div className="flex items-center gap-2.5 text-burgundy">
                    <HeartHandshake className="h-5 w-5 text-gold-dark" aria-hidden="true" />
                    <h3 className="font-heading text-xl font-semibold">
                      Family-Managed With Consent
                    </h3>
                  </div>
                  <p className="mt-2 text-sm text-charcoal-muted sm:text-base">
                    Parents or siblings use a separate login only after the
                    adult owner approves granular permissions — and contact
                    sharing remains off unless separately delegated.
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-4">
                <ButtonLink href="/about" variant="outline">
                  Read Our Philosophy
                </ButtonLink>
                <ButtonLink href="/safety" variant="ghost">
                  Explore Safety &amp; FAQs
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Preview */}
      <section className="bg-white py-16 sm:py-24">
        <div className="saanjh-container">
          <SectionHeading
            eyebrow="Step by Step"
            title="A Calm Path From Discovery to Mutual Consent"
            description="No rushed unlocks, no unsolicited calls. Every step moves forward only when both people choose to."
            align="center"
          />

          <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {JOURNEY_STEPS.map((item) => (
              <li
                key={item.step}
                className="relative flex flex-col rounded-2xl border border-gold/25 bg-ivory-light/60 p-6"
              >
                <span className="font-display text-4xl font-semibold text-gold-dark">
                  {item.step}
                </span>
                <h3 className="mt-3 font-heading text-2xl font-semibold text-burgundy">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm text-charcoal-muted sm:text-base">
                  {item.text}
                </p>
              </li>
            ))}
          </ol>

          <div className="mt-10 text-center">
            <ButtonLink href="/how-it-works" variant="outline">
              See Full Privacy &amp; Consent Walkthrough
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* Membership Preview */}
      <section className="border-y border-gold/25 bg-ivory py-16 sm:py-24">
        <div className="saanjh-container">
          <SectionHeading
            eyebrow="Transparent Options"
            title="Self-Service Freedom or Guided Human Care"
            description="Start free with SAANJH Basic, upgrade for richer discovery, or choose dedicated human matchmaking in SAANJH Elite."
            align="center"
          />

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {COMMERCIAL_PLANS.map((plan) => (
              <article
                key={plan.planCode}
                className={`flex flex-col rounded-3xl border p-7 ${
                  plan.highlighted
                    ? "border-burgundy bg-burgundy text-ivory shadow-lg"
                    : "border-gold/35 bg-white text-charcoal shadow-xs"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider ${
                      plan.highlighted
                        ? "bg-gold/25 text-gold-light"
                        : "bg-ivory text-gold-dark"
                    }`}
                  >
                    {plan.tierBadge}
                  </span>
                </div>

                <h3
                  className={`mt-5 font-heading text-3xl font-semibold ${
                    plan.highlighted ? "text-white" : "text-burgundy"
                  }`}
                >
                  {plan.planName}
                </h3>

                <div className="mt-3 flex items-baseline gap-2">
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

                <p
                  className={`mt-4 text-sm sm:text-base ${
                    plan.highlighted ? "text-ivory/90" : "text-charcoal-muted"
                  }`}
                >
                  {plan.summary}
                </p>

                <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                  {plan.features.slice(0, 4).map((feature) => (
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

                <div className="mt-7 pt-5 border-t border-gold/25">
                  <ButtonLink
                    href={
                      plan.planCode === "ELITE_3M"
                        ? "/assisted-matchmaking"
                        : "/membership"
                    }
                    variant={plan.highlighted ? "secondary" : "outline"}
                    className="w-full"
                  >
                    {plan.planCode === "ELITE_3M"
                      ? "Explore Assisted Matchmaking"
                      : "View Full Plan Details"}
                  </ButtonLink>
                </div>
              </article>
            ))}
          </div>

          <p className="mx-auto mt-8 max-w-3xl text-center text-xs text-charcoal-muted sm:text-sm">
            {PLAN_DISCLOSURES.illustrativeNotice}
          </p>
        </div>
      </section>

      {/* Assisted Matchmaking Teaser */}
      <section className="bg-white py-16 sm:py-24">
        <div className="saanjh-container">
          <div className="grid items-center gap-10 rounded-3xl border border-gold/30 bg-ivory-light p-7 sm:p-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
                SAANJH Elite — Assisted Matchmaking
              </p>
              <h2 className="mt-3 font-heading text-3xl font-semibold text-burgundy sm:text-4xl">
                Prefer a Dedicated Human Matchmaker?
              </h2>
              <p className="mt-4 text-base text-charcoal sm:text-lg leading-relaxed">
                For busy professionals, families seeking personal guidance, or
                adults who value curated introductions over endless browsing,
                our assisted matchmaking tier pairs you with an assigned human
                matchmaker bound by strict case-only privacy rules.
              </p>
              <div className="mt-7 flex flex-wrap gap-4">
                <ButtonLink href="/assisted-matchmaking" variant="primary">
                  Learn About Assisted Matchmaking
                </ButtonLink>
                <ButtonLink href="/contact" variant="outline">
                  Speak With Pune Support
                </ButtonLink>
              </div>
            </div>
            <div className="mx-auto w-full max-w-[250px] lg:col-span-5">
              <EditorialImage image={MARKETING_IMAGES.assistedLantern} />
            </div>
          </div>
        </div>
      </section>

      {/* Closing CTA Banner */}
      <section className="bg-burgundy py-16 text-ivory sm:py-20">
        <div className="saanjh-container text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-light">
            {SITE_CONFIG.promise}
          </p>
          <h2 className="mx-auto mt-3 max-w-2xl font-display text-3xl font-semibold text-white sm:text-5xl">
            {SITE_CONFIG.tagline}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-ivory/85 sm:text-lg">
            Review how SAANJH protects your profile and prepare for member
            onboarding — or reach out directly to our support team in Pune.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <ButtonLink
              href={SITE_CONFIG.primaryCtaHref}
              variant="secondary"
              size="lg"
            >
              {SITE_CONFIG.primaryCtaLabel}
            </ButtonLink>
            <Link
              href="/contact"
              className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-ivory/40 px-7 py-3.5 text-base font-medium text-white transition-colors hover:bg-white/10"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
