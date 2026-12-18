import type { Metadata } from "next";
import React from "react";
import { redirect } from "next/navigation";
import { PageHero } from "@/components/ui/PageHero";
import { SupportWorkspace } from "@/components/support/SupportWorkspace";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import {
  listScopedMatchmakerCases,
  listSupportTickets,
} from "@/services/admin/admin-service";

export const metadata: Metadata = {
  title: "Member Support & Assisted Cases",
  description:
    "Submit least-privilege support tickets and track your dedicated SAANJH Elite assisted matchmaking case.",
};

export const dynamic = "force-dynamic";

export default async function SupportPage() {
  const session = await getAuthenticatedSessionFromCookies();
  if (!session) {
    redirect("/login");
  }

  const tickets = listSupportTickets(session.userId);
  const cases = listScopedMatchmakerCases(session.userId);

  return (
    <>
      <PageHero
        eyebrow="Phase 7 — Support & Assisted Service"
        title="Member Support &amp; Matchmaker Case Tracker"
        description="Reach our support desk or monitor your dedicated SAANJH Elite matchmaking milestones. Staff access is strictly role-scoped and audit-logged."
      />

      <section className="bg-ivory-light py-12 sm:py-16">
        <div className="saanjh-container">
          <SupportWorkspace initialTickets={tickets} initialCases={cases} />
        </div>
      </section>
    </>
  );
}
