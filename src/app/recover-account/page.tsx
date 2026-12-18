import type { Metadata } from "next";
import React from "react";
import { PageHero } from "@/components/ui/PageHero";
import { RecoverAccountForm } from "@/components/auth/RecoverAccountForm";

export const metadata: Metadata = {
  title: "Account Recovery",
  description:
    "Recover access to your SAANJH Matrimony account using an expiring, rate-limited 6-digit OTP verification code.",
};

export default function RecoverAccountPage() {
  return (
    <>
      <PageHero
        eyebrow="Account Recovery"
        title="Reset Your Password Safely"
        description="Request an expiring 6-digit verification code sent to your registered email. Resetting your password immediately signs out all previous sessions."
      />

      <section className="bg-ivory-light py-14 sm:py-20">
        <div className="saanjh-container">
          <div className="mx-auto max-w-lg">
            <RecoverAccountForm />
          </div>
        </div>
      </section>
    </>
  );
}
