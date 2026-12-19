import type { Metadata } from "next";
import React from "react";
import { WifiOff } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";

export const metadata: Metadata = {
  title: "Offline",
  description: "You appear to be offline. Reconnect to access SAANJH Matrimony.",
};

export default function OfflinePage() {
  return (
    <section className="bg-ivory-light py-24 sm:py-32">
      <div className="saanjh-container text-center">
        <WifiOff
          className="mx-auto h-12 w-12 text-burgundy"
          aria-hidden="true"
        />
        <h1 className="mt-5 font-heading text-4xl font-semibold text-burgundy">
          You Are Currently Offline
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-base text-charcoal-muted">
          To protect member privacy, private profiles and contact details are
          never cached offline. Reconnect to the internet and refresh to
          continue on SAANJH Matrimony.
        </p>
        <div className="mt-8">
          <ButtonLink href="/" variant="primary">
            Try Returning Home
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
