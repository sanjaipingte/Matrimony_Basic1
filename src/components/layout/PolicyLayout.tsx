import React from "react";
import Link from "next/link";
import { Info } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { FOOTER_NAV } from "@/config/site";

interface PolicySection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

interface PolicyLayoutProps {
  eyebrow: string;
  title: string;
  description: string;
  effectiveLabel: string;
  sections: PolicySection[];
}

export function PolicyLayout({
  eyebrow,
  title,
  description,
  effectiveLabel,
  sections,
}: PolicyLayoutProps) {
  return (
    <>
      <PageHero eyebrow={eyebrow} title={title} description={description} />

      <section className="bg-white py-14 sm:py-20">
        <div className="saanjh-container">
          <div className="grid gap-10 lg:grid-cols-12">
            <article className="space-y-8 lg:col-span-8">
              <div className="flex items-start gap-3 rounded-2xl border border-gold/40 bg-ivory p-4 text-sm text-charcoal">
                <Info
                  className="mt-0.5 h-5 w-5 shrink-0 text-burgundy"
                  aria-hidden="true"
                />
                <p>
                  <strong>Status:</strong> {effectiveLabel}
                </p>
              </div>

              {sections.map((section) => (
                <section key={section.heading} className="space-y-3">
                  <h2 className="font-heading text-2xl font-semibold text-burgundy sm:text-3xl">
                    {section.heading}
                  </h2>
                  {section.paragraphs.map((paragraph) => (
                    <p
                      key={paragraph}
                      className="text-base text-charcoal leading-relaxed"
                    >
                      {paragraph}
                    </p>
                  ))}
                  {section.bullets ? (
                    <ul className="list-disc space-y-2 pl-5 text-base text-charcoal-muted">
                      {section.bullets.map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  ) : null}
                </section>
              ))}
            </article>

            <aside className="lg:col-span-4">
              <div className="sticky top-28 rounded-3xl border border-gold/30 bg-ivory-light p-6">
                <h2 className="font-heading text-2xl font-semibold text-burgundy">
                  Policies &amp; Governance
                </h2>
                <ul className="mt-4 space-y-2.5 text-sm sm:text-base">
                  {[...FOOTER_NAV.policies, ...FOOTER_NAV.trustAndSupport].map(
                    (item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          className="text-charcoal hover:text-burgundy hover:underline underline-offset-4"
                        >
                          {item.label}
                        </Link>
                      </li>
                    )
                  )}
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
