import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { AdminConsole } from "@/components/admin/AdminConsole";
import { getAuthenticatedSessionFromCookies } from "@/services/auth/session";
import {
  getAdminDashboardOverview,
  isSessionAdminMfaVerified,
} from "@/services/admin/admin-service";
import { listConfigurablePlans } from "@/services/commerce/commerce-service";
import { AppServiceError } from "@/services/auth/crypto";

export const metadata: Metadata = {
  title: "Staff & Admin Console",
  description:
    "Role-scoped operations workspace for SAANJH super admins, moderators, matchmakers, and support agents.",
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAuthenticatedSessionFromCookies();
  if (!session) {
    redirect("/login");
  }

  let overview: ReturnType<typeof getAdminDashboardOverview> | null = null;
  let deniedMessage: string | null = null;

  try {
    overview = getAdminDashboardOverview(session.userId);
  } catch (error) {
    deniedMessage =
      error instanceof AppServiceError
        ? error.message
        : "Staff role required to access this workspace.";
  }

  if (!overview) {
    return (
      <>
        <PageHero
          eyebrow="Access Restricted (Least Privilege)"
          title="Staff Authorization Required"
          description={deniedMessage ?? "Insufficient privileges."}
        />
        <section className="bg-ivory-light py-14">
          <div className="saanjh-container">
            <div className="flex items-start gap-3 rounded-3xl border border-burgundy/30 bg-white p-8">
              <ShieldAlert
                className="mt-0.5 h-6 w-6 shrink-0 text-burgundy"
                aria-hidden="true"
              />
              <div>
                <p className="text-base text-charcoal">
                  Only verified staff holding{" "}
                  <code className="rounded bg-ivory px-1.5 py-0.5 text-sm">super_admin</code>,{" "}
                  <code className="rounded bg-ivory px-1.5 py-0.5 text-sm">moderator</code>,{" "}
                  <code className="rounded bg-ivory px-1.5 py-0.5 text-sm">matchmaker</code>, or{" "}
                  <code className="rounded bg-ivory px-1.5 py-0.5 text-sm">support_agent</code>{" "}
                  roles may view operations queues.
                </p>
                <Link
                  href="/profile"
                  className="mt-4 inline-flex min-h-[42px] items-center rounded-full bg-burgundy px-5 py-2 text-sm font-medium text-white"
                >
                  Return to Member Profile
                </Link>
              </div>
            </div>
          </div>
        </section>
      </>
    );
  }

  const plans = listConfigurablePlans(true);
  const initialMfaVerified = isSessionAdminMfaVerified(session.sessionId);

  return (
    <>
      <PageHero
        eyebrow="Role-Scoped Operations Console"
        title="SAANJH Operations, Moderation &amp; Matchmaking"
        description={`Active staff roles: ${overview.roles.join(", ")}. Matchmakers see assigned cases only; support agents cannot read private contact vaults; privileged changes are audit-logged.`}
      />

      <section className="bg-ivory-light py-12 sm:py-16">
        <div className="saanjh-container">
          <AdminConsole
            initialOverview={overview}
            initialPlans={plans}
            initialMfaVerified={initialMfaVerified}
          />
        </div>
      </section>
    </>
  );
}
