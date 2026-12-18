import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PageHero } from "@/components/ui/PageHero";
import { DiscoveryWorkspace } from "@/components/discovery/DiscoveryWorkspace";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import {
  getPreferenceRecommendations,
  listShortlistedProfiles,
  searchDiscoverableProfiles,
  type DiscoveryResultItem,
  type RecommendationItem,
} from "@/services/discovery/discovery-service";
import { AppServiceError } from "@/services/auth/crypto";

export const metadata: Metadata = {
  title: "Discover Matches",
  description:
    "Explore limited, privacy-first member profiles with server-side filters, preference recommendations, shortlists, and instant block/report controls.",
};

export const dynamic = "force-dynamic";

export default async function DiscoverPage() {
  const session = await getAuthenticatedSessionFromCookies();
  if (!session) {
    redirect("/login");
  }

  let initialResults: DiscoveryResultItem[] = [];
  let initialPagination = { page: 1, pageSize: 12, total: 0, totalPages: 1 };
  let initialRecommendations: RecommendationItem[] = [];
  let initialShortlist: DiscoveryResultItem[] = [];
  let errorMessage: string | null = null;

  try {
    const search = searchDiscoverableProfiles(session.userId, {});
    initialResults = search.items;
    initialPagination = search.pagination;
    initialRecommendations = getPreferenceRecommendations(session.userId, 6);
    initialShortlist = listShortlistedProfiles(session.userId);
  } catch (error) {
    errorMessage =
      error instanceof AppServiceError
        ? error.message
        : "Complete OTP verification and create your profile before discovering matches.";
  }

  if (errorMessage) {
    return (
      <>
        <PageHero
          eyebrow="Discovery Access"
          title="Complete Verification to Explore Matches"
          description={errorMessage}
        />
        <section className="bg-ivory-light py-14">
          <div className="saanjh-container">
            <div className="flex flex-wrap gap-3 rounded-3xl border border-gold/35 bg-white p-8">
              <Link
                href="/verify"
                className="inline-flex min-h-[44px] items-center rounded-full bg-burgundy px-6 py-2.5 text-sm font-medium text-white hover:bg-burgundy-dark"
              >
                Verify Email / Phone OTP
              </Link>
              <Link
                href="/profile"
                className="inline-flex min-h-[44px] items-center rounded-full border border-burgundy/35 bg-white px-6 py-2.5 text-sm font-medium text-burgundy hover:bg-ivory"
              >
                Open Profile Wizard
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
        eyebrow="Phase 4 — Mindful Discovery"
        title="Discover Compatible Profiles With Privacy First"
        description="Every result shows only limited searchable fields, calculated age, and blurred teaser photos. Hidden, paused, or blocked profiles never appear."
      />

      <section className="bg-ivory-light py-12 sm:py-16">
        <div className="saanjh-container">
          <DiscoveryWorkspace
            initialResults={initialResults}
            initialPagination={initialPagination}
            initialRecommendations={initialRecommendations}
            initialShortlist={initialShortlist}
          />
        </div>
      </section>
    </>
  );
}
