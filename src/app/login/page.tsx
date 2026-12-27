import type { Metadata } from "next";
import React from "react";
import { isAuthVerificationDisabled } from "@/config/features";
import { PageHero } from "@/components/ui/PageHero";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in securely to your SAANJH Matrimony adult account or separate family manager account.",
};

export const dynamic = "force-dynamic";

export default function LoginPage() {
  const verificationDisabled = isAuthVerificationDisabled();

  return (
    <>
      <PageHero
        eyebrow="Secure Member Access"
        title="Welcome Back to SAANJH"
        description={
          verificationDisabled
            ? "Sign in with your details below. Sign In verification is temporarily disabled for now — your Sign In details are saved directly to the database."
            : "Sign in to continue your saved onboarding draft, complete OTP channel verification, or review family delegation approvals."
        }
      />

      <section className="bg-ivory-light py-14 sm:py-20">
        <div className="saanjh-container">
          <div className="mx-auto max-w-lg">
            <LoginForm verificationDisabled={verificationDisabled} />
          </div>
        </div>
      </section>
    </>
  );
}
