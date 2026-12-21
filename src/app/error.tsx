"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { RefreshCw, ShieldAlert } from "lucide-react";

export default function AppErrorBoundary({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      console.error("[SAANJH Error Boundary]", error);
    }
  }, [error]);

  return (
    <section className="bg-ivory-light py-20 sm:py-28">
      <div className="saanjh-container max-w-2xl text-center">
        <div className="rounded-3xl border border-gold/35 bg-white p-8 shadow-sm sm:p-10">
          <ShieldAlert
            className="mx-auto h-11 w-11 text-burgundy"
            aria-hidden="true"
          />
          <h1 className="mt-5 font-heading text-3xl font-semibold text-burgundy sm:text-4xl">
            We Hit an Unexpected Interruption
          </h1>
          <p className="mt-3 text-base text-charcoal-muted">
            Your private profile data remains safe. Please try loading this page
            again, or return to the SAANJH home page.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => retry()}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-burgundy px-6 py-3 text-sm font-medium text-white hover:bg-burgundy-dark"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Try Again
            </button>
            <Link
              href="/"
              className="inline-flex min-h-[46px] items-center rounded-full border border-burgundy/35 bg-white px-6 py-3 text-sm font-medium text-burgundy hover:bg-ivory"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
