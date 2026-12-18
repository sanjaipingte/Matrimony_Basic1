import type { Metadata } from "next";
import React from "react";
import { redirect } from "next/navigation";
import { PageHero } from "@/components/ui/PageHero";
import { OnboardingWorkspace } from "@/components/onboarding/OnboardingWorkspace";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import { getOnboardingOverview } from "@/services/auth/auth-service";

export const metadata: Metadata = {
  title: "Member Onboarding",
  description:
    "Save and resume your SAANJH Matrimony individual profile or adult-approved family delegation onboarding.",
};

export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const session = await getAuthenticatedSessionFromCookies();
  if (!session) {
    redirect("/login");
  }

  const overview = getOnboardingOverview(session.userId);

  return (
    <>
      <PageHero
        eyebrow="Phase 2 — Save & Resume Onboarding"
        title="Build Your Privacy-First Beginning"
        description="Save your progress anytime. Complete OTP channel verification and manage optional family delegation with granular, revocable permissions."
      />

      <section className="bg-ivory-light py-12 sm:py-16">
        <div className="saanjh-container">
          <OnboardingWorkspace initialData={overview} />
        </div>
      </section>
    </>
  );
}
