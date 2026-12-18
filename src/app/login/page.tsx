import type { Metadata } from "next";
import React from "react";
import { PageHero } from "@/components/ui/PageHero";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in securely to your SAANJH Matrimony adult account or separate family manager account.",
};

export default function LoginPage() {
  return (
    <>
      <PageHero
        eyebrow="Secure Member Access"
        title="Welcome Back to SAANJH"
        description="Sign in to continue your saved onboarding draft, complete OTP channel verification, or review family delegation approvals."
      />

      <section className="bg-ivory-light py-14 sm:py-20">
        <div className="saanjh-container">
          <div className="mx-auto max-w-lg">
            <LoginForm />
          </div>
        </div>
      </section>
    </>
  );
}
