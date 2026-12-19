import type { Metadata } from "next";
import React from "react";
import { Clock, Mail, MapPin, Phone, ShieldAlert } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { PageHero } from "@/components/ui/PageHero";
import { ButtonLink } from "@/components/ui/ButtonLink";

export const metadata: Metadata = {
  title: "Grievance & Support",
  description:
    "How to raise a safety escalation, privacy concern, data deletion request, or formal grievance with SAANJH Matrimony.",
};

export default function GrievancePage() {
  return (
    <>
      <PageHero
        eyebrow="Grievance & Support"
        title="Accountable Resolution for Safety, Privacy &amp; Service Concerns"
        description="If something feels wrong — whether a privacy question, a community conduct concern, a data request, or a service complaint — you have a clear, responsive escalation path."
      />

      <section className="bg-white py-16 sm:py-20">
        <div className="saanjh-container">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <article className="rounded-3xl border border-gold/30 bg-ivory-light p-6 sm:p-8">
                <h2 className="font-heading text-2xl font-semibold text-burgundy sm:text-3xl">
                  What You Can Escalate Here
                </h2>
                <ul className="mt-4 list-disc space-y-2.5 pl-5 text-base text-charcoal">
                  <li>
                    Privacy concerns, unauthorized profile claims, or consent
                    withdrawal / account deletion requests.
                  </li>
                  <li>
                    Safety concerns, impersonation, harassment, or suspected
                    financial fraud.
                  </li>
                  <li>
                    Billing, receipt, cancellation, or assisted matchmaking
                    service concerns (once commerce launches).
                  </li>
                  <li>
                    Accessibility barriers or feedback to make SAANJH easier for
                    older adults and families.
                  </li>
                </ul>
              </article>

              <article className="rounded-3xl border border-gold/30 bg-white p-6 sm:p-8 shadow-2xs">
                <h2 className="font-heading text-2xl font-semibold text-burgundy sm:text-3xl">
                  Target Response Commitment
                </h2>
                <dl className="mt-4 space-y-4 text-sm sm:text-base">
                  <div className="rounded-2xl bg-ivory-light p-4">
                    <dt className="font-semibold text-burgundy">
                      Initial Acknowledgement
                    </dt>
                    <dd className="mt-1 text-charcoal-muted">
                      Within 1 business day (target within 24 hours for urgent
                      safety or unauthorized-profile reports).
                    </dd>
                  </div>
                  <div className="rounded-2xl bg-ivory-light p-4">
                    <dt className="font-semibold text-burgundy">
                      Substantive Review &amp; Resolution
                    </dt>
                    <dd className="mt-1 text-charcoal-muted">
                      Target within 7–15 business days depending on complexity,
                      with clear status updates provided via email.
                    </dd>
                  </div>
                </dl>
              </article>
            </div>

            <aside className="space-y-6 lg:col-span-5">
              <div className="rounded-3xl border border-burgundy/25 bg-burgundy p-7 text-ivory">
                <div className="flex items-center gap-2 text-gold-light">
                  <ShieldAlert className="h-5 w-5" aria-hidden="true" />
                  <span className="text-xs font-semibold uppercase tracking-[0.2em]">
                    Grievance &amp; Support Desk
                  </span>
                </div>
                <h2 className="mt-2 font-heading text-3xl font-semibold text-white">
                  Direct Escalation Channels
                </h2>
                <dl className="mt-6 space-y-4 text-sm text-ivory/90">
                  <div className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold-light" aria-hidden="true" />
                    <div>
                      <dt className="font-semibold text-white">Email</dt>
                      <dd>
                        <a
                          href={`mailto:${SITE_CONFIG.contact.email}?subject=${encodeURIComponent("[SAANJH Grievance] Support Escalation")}`}
                          className="underline underline-offset-4 hover:text-white"
                        >
                          {SITE_CONFIG.contact.email}
                        </a>
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold-light" aria-hidden="true" />
                    <div>
                      <dt className="font-semibold text-white">
                        Phone / WhatsApp
                      </dt>
                      <dd>{SITE_CONFIG.contact.phoneDisplay}</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold-light" aria-hidden="true" />
                    <div>
                      <dt className="font-semibold text-white">Hours</dt>
                      <dd>{SITE_CONFIG.contact.hours}</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-light" aria-hidden="true" />
                    <div>
                      <dt className="font-semibold text-white">Jurisdiction</dt>
                      <dd>{SITE_CONFIG.contact.city}</dd>
                    </div>
                  </div>
                </dl>

                <p className="mt-6 border-t border-gold/25 pt-4 text-xs text-ivory/75">
                  Formal statutory Grievance Officer designation details will be
                  published here prior to commercial member onboarding following
                  final legal entity confirmation.
                </p>
              </div>

              <div className="text-center">
                <ButtonLink href="/contact" variant="outline" className="w-full">
                  Open Contact &amp; Message Draft Tool
                </ButtonLink>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
