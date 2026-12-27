import type { Metadata } from "next";
import React from "react";
import { ShieldCheck } from "lucide-react";
import { isAuthVerificationDisabled } from "@/config/features";
import { PageHero } from "@/components/ui/PageHero";
import { RegisterForm } from "@/components/auth/RegisterForm";
import type { OnboardingMode } from "@/types/database";

export const metadata: Metadata = {
  title: "Create Your Free Account",
  description:
    "Register for SAANJH Matrimony as an eligible adult or a separate family manager account with versioned consent and privacy defaults.",
};

export const dynamic = "force-dynamic";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const params = await searchParams;
  const initialMode: OnboardingMode =
    params.mode === "family_manager" ? "family_manager" : "individual";
  const verificationDisabled = isAuthVerificationDisabled();

  return (
    <>
      <PageHero
        eyebrow="Account Registration"
        title="Begin With Privacy &amp; Consent Built In"
        description={
          verificationDisabled
            ? "Create your free adult profile or a separate family manager account. Verification is temporarily disabled for now — your account and free profile are saved directly to the database."
            : "Create your free adult account or a separate family manager login. Your phone and email remain strictly private and require OTP channel verification before any profile can leave draft status."
        }
      />

      <section className="bg-ivory-light py-14 sm:py-18">
        <div className="saanjh-container">
          <div className="grid items-start gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <RegisterForm
                initialMode={initialMode}
                verificationDisabled={verificationDisabled}
              />
            </div>

            <aside className="space-y-5 lg:col-span-4">
              <div className="rounded-3xl border border-gold/30 bg-white p-6">
                <div className="flex items-center gap-2 text-burgundy">
                  <ShieldCheck className="h-5 w-5 text-gold-dark" aria-hidden="true" />
                  <h2 className="font-heading text-2xl font-semibold">
                    What Happens Next
                  </h2>
                </div>
                <ol className="mt-4 list-decimal space-y-2.5 pl-5 text-sm text-charcoal-muted">
                  <li>
                    {verificationDisabled
                      ? "Your account and free profile are saved immediately to the SAANJH database (OTP verification is temporarily disabled and will be enabled later)."
                      : "Verify your email and/or mobile channel using an expiring, rate-limited 6-digit OTP."}
                  </li>
                  <li>
                    Save and resume your Individual or Family-Managed onboarding
                    at your own pace.
                  </li>
                  <li>
                    Keep photos blurred by default and contact details private
                    until mutual approval.
                  </li>
                </ol>
              </div>

              <div className="rounded-3xl border border-gold/30 bg-ivory p-5 text-xs text-charcoal-muted leading-relaxed">
                <strong className="block text-sm text-burgundy mb-1">
                  Honest Verification Note
                </strong>
                OTP verification confirms control of your phone or email channel
                only — never legal identity. SAANJH never asks for Aadhaar by
                default.
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
