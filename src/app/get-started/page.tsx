import type { Metadata } from "next";
import React from "react";
import { CheckCircle2, Lock, Mail, MessageCircle, ShieldCheck, Users } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { MARKETING_IMAGES } from "@/config/images";
import { PageHero } from "@/components/ui/PageHero";
import { EditorialImage } from "@/components/ui/EditorialImage";
import { ButtonLink } from "@/components/ui/ButtonLink";

export const metadata: Metadata = {
  title: "Create Your Free Profile — Onboarding Preview",
  description:
    "See how SAANJH Matrimony adult registration, OTP channel verification, and family-managed onboarding will work when member onboarding opens in Phase 2.",
};

const ONBOARDING_CHECKLIST = [
  "Adult eligibility confirmation (18+ years) for first marriage or remarriage.",
  "Phone and email OTP verification (expiring, rate-limited; confirms channel control only).",
  "Choice of Self-Managed Adult Profile or Family-Managed Profile (requiring separate manager login and explicit adult approval).",
  "Privacy defaults active from minute one: blurred teaser photos and strictly private contact fields.",
  "Explicit, versioned acceptance of Privacy Policy, Terms of Service, and Community Guidelines.",
];

export default function GetStartedPage() {
  return (
    <>
      <PageHero
        eyebrow="Phase 2 — Registration & Onboarding Active"
        title="Choose How You Would Like to Begin"
        description="Start your free adult account or create a separate family manager login. OTP channel verification, versioned consent logging, save-and-resume onboarding, and revocable family delegation are ready."
      >
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/register?mode=individual" variant="primary" size="lg">
            Create Free Adult Account
          </ButtonLink>
          <ButtonLink href="/register?mode=family_manager" variant="outline" size="lg">
            Family Manager Account
          </ButtonLink>
          <ButtonLink href="/login" variant="ghost" size="lg">
            Sign In
          </ButtonLink>
        </div>
      </PageHero>

      <section className="bg-white py-16 sm:py-22">
        <div className="saanjh-container">
          <div className="grid items-start gap-12 lg:grid-cols-12">
            <div className="space-y-8 lg:col-span-7">
              <div className="rounded-3xl border border-gold/40 bg-ivory p-6 sm:p-8">
                <div className="flex items-center gap-2.5 text-burgundy">
                  <ShieldCheck className="h-5 w-5 text-gold-dark" aria-hidden="true" />
                  <h2 className="font-heading text-2xl font-semibold sm:text-3xl">
                    What Free Profile Registration Will Include
                  </h2>
                </div>
                <ul className="mt-5 space-y-3 text-sm text-charcoal sm:text-base">
                  {ONBOARDING_CHECKLIST.map((item) => (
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

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="rounded-2xl border border-gold/30 bg-ivory-light/70 p-6">
                  <Lock className="h-5 w-5 text-gold-dark" aria-hidden="true" />
                  <h3 className="mt-3 font-heading text-2xl font-semibold text-burgundy">
                    Joining for Yourself
                  </h3>
                  <p className="mt-2 text-sm text-charcoal-muted sm:text-base">
                    Save and resume your multi-step profile wizard at your own
                    pace, preview how limited fields appear, and keep contact
                    details locked behind mutual approval.
                  </p>
                </div>

                <div className="rounded-2xl border border-gold/30 bg-ivory-light/70 p-6">
                  <Users className="h-5 w-5 text-gold-dark" aria-hidden="true" />
                  <h3 className="mt-3 font-heading text-2xl font-semibold text-burgundy">
                    Helping an Adult Family Member
                  </h3>
                  <p className="mt-2 text-sm text-charcoal-muted sm:text-base">
                    Parents or siblings will create their own separate login and
                    request granular delegation that the adult profile owner
                    explicitly approves and can revoke anytime.
                  </p>
                </div>
              </div>

              <div className="rounded-3xl border border-burgundy/25 bg-burgundy p-7 text-ivory">
                <h2 className="font-heading text-2xl font-semibold text-white sm:text-3xl">
                  Want to Be Notified When Registration Opens?
                </h2>
                <p className="mt-2 text-sm text-ivory/85 sm:text-base">
                  Write directly to our Pune support desk via email or WhatsApp
                  — we never collect sensitive documents during pre-launch.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <ButtonLink
                    href={`mailto:${SITE_CONFIG.contact.email}?subject=${encodeURIComponent("SAANJH Matrimony — Notify Me When Registration Opens")}`}
                    variant="secondary"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    Email Support Desk
                  </ButtonLink>
                  <ButtonLink
                    href={SITE_CONFIG.contact.whatsappHref}
                    variant="outline"
                    external
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Message on WhatsApp
                  </ButtonLink>
                </div>
              </div>
            </div>

            <aside className="mx-auto w-full max-w-[290px] lg:col-span-5">
              <EditorialImage
                image={MARKETING_IMAGES.aboutFloralAisle}
                caption="Your profile. Your privacy. Your decision."
              />
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
