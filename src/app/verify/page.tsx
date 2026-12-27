import type { Metadata } from "next";
import React from "react";
import { redirect } from "next/navigation";
import { isAuthVerificationDisabled } from "@/config/features";
import { PageHero } from "@/components/ui/PageHero";
import { VerifyChannelsPanel } from "@/components/auth/VerifyChannelsPanel";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import { getSessionAccountSummary } from "@/services/auth/auth-service";

export const metadata: Metadata = {
  title: "Verify Email & Phone OTP",
  description:
    "Verify control of your email and mobile number via expiring, rate-limited 6-digit OTP codes on SAANJH Matrimony.",
};

export const dynamic = "force-dynamic";

export default async function VerifyPage() {
  const session = await getAuthenticatedSessionFromCookies();
  if (!session) {
    redirect("/login");
  }

  const account = getSessionAccountSummary(session.userId);
  const verificationDisabled = isAuthVerificationDisabled();

  return (
    <>
      <PageHero
        eyebrow="Channel Verification"
        title="Verify Your Email &amp; Mobile Channel"
        description={
          verificationDisabled
            ? "OTP channel verification is temporarily disabled and will be enabled later. Your account is already active — continue directly to Onboarding or your Profile."
            : "Codes expire after 5 minutes, enforce a 60-second resend cooldown, limit incorrect attempts, and are stored only as cryptographic hashes."
        }
      />

      <section className="bg-ivory-light py-14 sm:py-18">
        <div className="saanjh-container">
          <VerifyChannelsPanel
            initialAccount={account}
            verificationDisabled={verificationDisabled}
          />
        </div>
      </section>
    </>
  );
}
