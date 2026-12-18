import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PageHero } from "@/components/ui/PageHero";
import {
  ProfileWizard,
  type ProfileBundleProps,
} from "@/components/profile/ProfileWizard";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import { getEditableProfileBundle } from "@/services/profiles/profile-service";
import { AppServiceError } from "@/services/auth/crypto";

export const metadata: Metadata = {
  title: "My Profile & Privacy Vault",
  description:
    "Manage your limited searchable profile, private contact vault, partner preferences, blurred private photos, and publish/pause/hide/delete controls.",
};

export const dynamic = "force-dynamic";

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ profileId?: string }>;
}) {
  const session = await getAuthenticatedSessionFromCookies();
  if (!session) {
    redirect("/login");
  }

  const params = await searchParams;
  let bundle: ProfileBundleProps | null = null;
  let errorMessage: string | null = null;

  try {
    bundle = getEditableProfileBundle(
      session.userId,
      params.profileId || undefined
    );
  } catch (error) {
    errorMessage =
      error instanceof AppServiceError
        ? error.message
        : "No editable profile is linked to this account yet.";
  }

  if (!bundle) {
    return (
      <>
        <PageHero
          eyebrow="Profile Workspace"
          title="No Active Profile Linked Yet"
          description={
            errorMessage ?? "No editable profile is linked to this account yet."
          }
        />
        <section className="bg-ivory-light py-14">
          <div className="saanjh-container">
            <div className="rounded-3xl border border-gold/35 bg-white p-8">
              <p className="text-base text-charcoal-muted">
                If you are a family manager, ask the adult profile owner to
                approve your delegation in Onboarding first. If you are joining
                for yourself, create your profile draft in Onboarding.
              </p>
              <Link
                href="/onboarding"
                className="mt-5 inline-flex min-h-[46px] items-center rounded-full bg-burgundy px-6 py-3 text-sm font-medium text-white hover:bg-burgundy-dark"
              >
                Go to Onboarding &amp; Family Delegation
              </Link>
            </div>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHero
        eyebrow="Phase 3 — Profile & Privacy Architecture"
        title="Your Profile. Your Privacy. Your Decision."
        description="Keep searchable details separate from your private contact vault, control blurred photo previews, and publish, pause, hide, or schedule deletion anytime."
      />

      <section className="bg-ivory-light py-12 sm:py-16">
        <div className="saanjh-container">
          <ProfileWizard initialBundle={bundle} />
        </div>
      </section>
    </>
  );
}
