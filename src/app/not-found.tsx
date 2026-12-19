import React from "react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { SITE_CONFIG } from "@/config/site";

export default function NotFound() {
  return (
    <section className="bg-ivory-light py-24 sm:py-32">
      <div className="saanjh-container text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-dark">
          Page Not Found
        </p>
        <h1 className="mt-3 font-heading text-4xl font-semibold text-burgundy sm:text-5xl">
          We Could Not Find That Page
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-base text-charcoal-muted sm:text-lg">
          The link you followed may have moved or does not exist yet on{" "}
          {SITE_CONFIG.brandName}. Return home or explore how our privacy-first
          matchmaking works.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <ButtonLink href="/" variant="primary">
            Return Home
          </ButtonLink>
          <ButtonLink href="/contact" variant="outline">
            Contact Support
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
