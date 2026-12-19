import React from "react";
import Link from "next/link";
import { Clock, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { FOOTER_NAV, SITE_CONFIG } from "@/config/site";
import { BrandMark } from "@/components/ui/BrandMark";

export function Footer() {
  return (
    <footer className="border-t border-gold/30 bg-burgundy text-ivory">
      <div className="saanjh-container py-14 sm:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <BrandMark size={40} className="ring-1 ring-gold/50 rounded-2xl" />
              <span className="flex flex-col">
                <span className="font-display text-2xl font-semibold tracking-wide text-white leading-none">
                  {SITE_CONFIG.shortName}
                </span>
                <span className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.22em] text-gold-light">
                  Matrimony
                </span>
              </span>
            </Link>
            <p className="mt-4 font-display text-xl text-ivory">
              {SITE_CONFIG.tagline}
            </p>
            <p className="mt-2 text-sm text-ivory/85 leading-relaxed">
              {SITE_CONFIG.promise} A thoughtful, inclusive matchmaking platform
              for eligible adults across first marriage and remarriage.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-burgundy-dark/60 px-3.5 py-1.5 text-xs font-medium text-gold-light">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              Mutual Consent Before Contact Sharing
            </div>
          </div>

          <div className="lg:col-span-2">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">
              Explore
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {FOOTER_NAV.explore.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-ivory/85 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">
              Safety &amp; Policies
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[...FOOTER_NAV.trustAndSupport, ...FOOTER_NAV.policies].map(
                (link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-ivory/85 transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                )
              )}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">
              Support Desk
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-ivory/85">
              <li className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-gold-light"
                  aria-hidden="true"
                />
                <span>{SITE_CONFIG.contact.city}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail
                  className="mt-0.5 h-4 w-4 shrink-0 text-gold-light"
                  aria-hidden="true"
                />
                <a
                  href={`mailto:${SITE_CONFIG.contact.email}`}
                  className="hover:text-white underline-offset-4 hover:underline"
                >
                  {SITE_CONFIG.contact.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone
                  className="mt-0.5 h-4 w-4 shrink-0 text-gold-light"
                  aria-hidden="true"
                />
                <a
                  href={`tel:+91${SITE_CONFIG.contact.phoneRaw}`}
                  className="hover:text-white underline-offset-4 hover:underline"
                >
                  {SITE_CONFIG.contact.phoneDisplay} (Phone / WhatsApp)
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock
                  className="mt-0.5 h-4 w-4 shrink-0 text-gold-light"
                  aria-hidden="true"
                />
                <span>{SITE_CONFIG.contact.hours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="my-10 h-px bg-gold/25" />

        <div className="flex flex-col gap-3 text-xs text-ivory/75 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE_CONFIG.brandName}.{" "}
            {SITE_CONFIG.workingBusinessDisclaimer}
          </p>
          <p className="shrink-0">
            OTP confirms channel control only, not legal identity.
          </p>
        </div>
      </div>
    </footer>
  );
}
