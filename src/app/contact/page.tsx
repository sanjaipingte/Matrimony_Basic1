import type { Metadata } from "next";
import React from "react";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { PageHero } from "@/components/ui/PageHero";
import { ContactComposer } from "@/components/sections/ContactComposer";
import { ButtonLink } from "@/components/ui/ButtonLink";

export const metadata: Metadata = {
  title: "Contact & Support",
  description:
    "Reach the SAANJH Matrimony support desk in Pune, Maharashtra via email, phone, or WhatsApp during business hours.",
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact & Support"
        title="Speak Directly With Our Support Desk"
        description="Have questions about SAANJH's privacy controls, family-managed profiles, upcoming launch phases, or assisted matchmaking? We are happy to assist during business hours."
      />

      <section className="bg-ivory-light py-16 sm:py-20">
        <div className="saanjh-container">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-3xl border border-gold/35 bg-white p-6 shadow-xs sm:p-8">
                <h2 className="font-heading text-2xl font-semibold text-burgundy sm:text-3xl">
                  Approved Business Contact
                </h2>
                <p className="mt-2 text-sm text-charcoal-muted">
                  All enquiries are handled in {SITE_CONFIG.contact.language}.
                </p>

                <dl className="mt-6 space-y-5 text-sm sm:text-base">
                  <div className="flex items-start gap-3.5">
                    <MapPin
                      className="mt-0.5 h-5 w-5 shrink-0 text-gold-dark"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="font-semibold text-burgundy">Location</dt>
                      <dd className="text-charcoal-muted">
                        {SITE_CONFIG.contact.city}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Mail
                      className="mt-0.5 h-5 w-5 shrink-0 text-gold-dark"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="font-semibold text-burgundy">Email</dt>
                      <dd>
                        <a
                          href={`mailto:${SITE_CONFIG.contact.email}`}
                          className="text-burgundy underline underline-offset-4 hover:text-burgundy-dark"
                        >
                          {SITE_CONFIG.contact.email}
                        </a>
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Phone
                      className="mt-0.5 h-5 w-5 shrink-0 text-gold-dark"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="font-semibold text-burgundy">
                        Phone &amp; WhatsApp
                      </dt>
                      <dd className="space-y-1">
                        <div>
                          <a
                            href={`tel:+91${SITE_CONFIG.contact.phoneRaw}`}
                            className="text-burgundy underline underline-offset-4 hover:text-burgundy-dark"
                          >
                            {SITE_CONFIG.contact.phoneDisplay}
                          </a>
                        </div>
                        <a
                          href={SITE_CONFIG.contact.whatsappHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-gold-dark hover:text-burgundy"
                        >
                          <MessageCircle className="h-4 w-4" aria-hidden="true" />
                          Chat on WhatsApp
                        </a>
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Clock
                      className="mt-0.5 h-5 w-5 shrink-0 text-gold-dark"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="font-semibold text-burgundy">
                        Support Hours
                      </dt>
                      <dd className="text-charcoal-muted">
                        {SITE_CONFIG.contact.hours}
                      </dd>
                    </div>
                  </div>
                </dl>
              </div>

              <div className="rounded-3xl border border-gold/30 bg-ivory p-6 text-sm text-charcoal-muted">
                <p className="font-semibold text-burgundy">
                  Safety or Policy Concern?
                </p>
                <p className="mt-1.5 leading-relaxed">
                  For formal grievances, privacy requests, or safety escalation,
                  please review our dedicated Grievance &amp; Support page.
                </p>
                <div className="mt-4">
                  <ButtonLink href="/grievance" variant="outline">
                    View Grievance &amp; Support
                  </ButtonLink>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <ContactComposer />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
