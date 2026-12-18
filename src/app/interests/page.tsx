import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PageHero } from "@/components/ui/PageHero";
import { InterestsWorkspace } from "@/components/discovery/InterestsWorkspace";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import {
  listBlockedProfiles,
  listMemberInterests,
  listSafeNotifications,
  type EnrichedInterestItem,
} from "@/services/discovery/discovery-service";
import type { BlockRecord, NotificationRecord } from "@/types/database";
import { AppServiceError } from "@/services/auth/crypto";

export const metadata: Metadata = {
  title: "Interests & Safety Controls",
  description:
    "Manage received, sent, and mutual interests, privacy-safe notifications, and blocked profiles on SAANJH Matrimony.",
};

export const dynamic = "force-dynamic";

export default async function InterestsPage() {
  const session = await getAuthenticatedSessionFromCookies();
  if (!session) {
    redirect("/login");
  }

  let sent: EnrichedInterestItem[] = [];
  let received: EnrichedInterestItem[] = [];
  let mutual: EnrichedInterestItem[] = [];
  let blocks: Array<{
    block: BlockRecord;
    displayName: string;
    profileCode: string;
  }> = [];
  let notifications: NotificationRecord[] = [];
  let errorMessage: string | null = null;

  try {
    const ints = listMemberInterests(session.userId);
    sent = ints.sent;
    received = ints.received;
    mutual = ints.mutual;
    blocks = listBlockedProfiles(session.userId);
    notifications = listSafeNotifications(session.userId);
  } catch (error) {
    errorMessage =
      error instanceof AppServiceError
        ? error.message
        : "Complete verification and profile setup to view interests.";
  }

  if (errorMessage) {
    return (
      <>
        <PageHero
          eyebrow="Interests Inbox"
          title="Verification Required"
          description={errorMessage}
        />
        <section className="bg-ivory-light py-14">
          <div className="saanjh-container">
            <Link
              href="/verify"
              className="inline-flex min-h-[44px] items-center rounded-full bg-burgundy px-6 py-2.5 text-sm font-medium text-white hover:bg-burgundy-dark"
            >
              Verify Account
            </Link>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHero
        eyebrow="Phase 4 — Interests & Safety"
        title="Interests, Mutual Matches &amp; Privacy-Safe Alerts"
        description="Accept, decline, or withdraw interests at your own pace. Accepting an interest never discloses phone or email without separate mutual contact consent."
      />

      <section className="bg-ivory-light py-12 sm:py-16">
        <div className="saanjh-container">
          <InterestsWorkspace
            initialSent={sent}
            initialReceived={received}
            initialMutual={mutual}
            initialBlocks={blocks}
            initialNotifications={notifications}
          />
        </div>
      </section>
    </>
  );
}
