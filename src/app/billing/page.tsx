import type { Metadata } from "next";
import React from "react";
import { redirect } from "next/navigation";
import { PageHero } from "@/components/ui/PageHero";
import { BillingWorkspace } from "@/components/commerce/BillingWorkspace";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import { getMemberBillingSummary } from "@/services/commerce/commerce-service";

export const metadata: Metadata = {
  title: "Membership Billing & Receipts",
  description:
    "View active entitlements, configurable SAANJH plans, server-side checkout orders, and payment receipts.",
};

export const dynamic = "force-dynamic";

export default async function BillingPage() {
  const session = await getAuthenticatedSessionFromCookies();
  if (!session) {
    redirect("/login");
  }

  const summary = getMemberBillingSummary(session.userId);

  return (
    <>
      <PageHero
        eyebrow="Phase 6 — Commerce & Entitlements"
        title="Transparent Memberships, Orders &amp; Receipts"
        description="Plans are configurable without code changes. Payments are verified strictly via server-side HMAC webhook signatures and idempotent event handling."
      />

      <section className="bg-ivory-light py-12 sm:py-16">
        <div className="saanjh-container">
          <BillingWorkspace initialSummary={summary} />
        </div>
      </section>
    </>
  );
}
