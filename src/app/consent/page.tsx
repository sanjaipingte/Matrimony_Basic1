import type { Metadata } from "next";
import React from "react";
import { redirect } from "next/navigation";
import { PageHero } from "@/components/ui/PageHero";
import { ConsentWorkspace } from "@/components/consent/ConsentWorkspace";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import { getConsentDashboard } from "@/services/consent/consent-service";
import { getNotificationPreferences } from "@/services/notifications/notification-dispatcher";

export const metadata: Metadata = {
  title: "Mutual Consent & Privacy Ledger",
  description:
    "Approve or revoke exact contact-sharing requests, manage photo-reveal consent, review your immutable consent ledger, and control privacy-safe notifications.",
};

export const dynamic = "force-dynamic";

export default async function ConsentPage() {
  const session = await getAuthenticatedSessionFromCookies();
  if (!session) {
    redirect("/login");
  }

  const dashboard = getConsentDashboard(session.userId);
  const notifPrefs = getNotificationPreferences(session.userId);

  return (
    <>
      <PageHero
        eyebrow="Consent & Notification Centre"
        title="Mutual Contact Consent &amp; Safe Alerts"
        description="Release only exact mutually approved contact fields, revoke future platform access in one click, and manage opt-in notification channels."
      />

      <section className="bg-ivory-light py-12 sm:py-16">
        <div className="saanjh-container">
          <ConsentWorkspace
            initialDashboard={dashboard}
            initialNotifPrefs={notifPrefs}
          />
        </div>
      </section>
    </>
  );
}
