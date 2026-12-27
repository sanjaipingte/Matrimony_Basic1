"use client";

import React, { useState } from "react";
import { KeyRound, ShieldCheck } from "lucide-react";
import { formatDateTimeIst } from "@/lib/format/date";
import { extractApiError, safeParseJson } from "@/lib/http/client-fetch";
import { AdminLookupManager } from "@/components/admin/AdminLookupManager";
import type {
  AuditLogRecord,
  CmsPageRecord,
  MatchmakerCaseRecord,
  PlanRecord,
  ReportRecord,
  SupportTicketRecord,
  UserRoleCode,
} from "@/types/database";

export interface AdminConsoleProps {
  initialOverview: {
    roles: UserRoleCode[];
    metrics: {
      totalAccounts: number;
      publishedProfiles: number;
      openReports: number;
      openSupportTickets: number;
      activeSubscriptions: number;
      matchmakerCasesCount: number;
    };
    reports: ReportRecord[];
    tickets: SupportTicketRecord[];
    matchmakerCases: MatchmakerCaseRecord[];
    cmsPages: CmsPageRecord[];
    auditLogs: AuditLogRecord[];
  };
  initialPlans: PlanRecord[];
  initialMfaVerified?: boolean;
}

export function AdminConsole({
  initialOverview,
  initialPlans,
  initialMfaVerified = false,
}: AdminConsoleProps) {
  const [overview, setOverview] = useState(initialOverview);
  const [plans, setPlans] = useState(initialPlans);
  const [mfaChallengeId, setMfaChallengeId] = useState<string | null>(null);
  const [mfaPreviewCode, setMfaPreviewCode] = useState<string | null>(null);
  const [mfaCode, setMfaCode] = useState("");
  const [mfaVerified, setMfaVerified] = useState(initialMfaVerified);

  const [noteByCase, setNoteByCase] = useState<Record<string, string>>({});
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      initialPlans.map((p) => [
        p.planCode,
        p.pricePaise % 100 === 0
          ? String(p.pricePaise / 100)
          : (p.pricePaise / 100).toFixed(2),
      ])
    )
  );

  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isSuperAdmin = overview.roles.includes("super_admin");
  const isModerator = overview.roles.includes("moderator") || isSuperAdmin;
  const isSupport = overview.roles.includes("support_agent") || isSuperAdmin;
  const isMatchmaker = overview.roles.includes("matchmaker") || isSuperAdmin;

  async function refreshOverview() {
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      if (res.ok) {
        const next = await safeParseJson<AdminConsoleProps["initialOverview"]>(res);
        if (next) setOverview(next);
      }
    } catch {
      // Preserve current rendered overview on transient refresh failure
    }
  }

  function handlePendingAdminFeature(featureName: string, detail: string) {
    setErrorMsg(null);
    setStatusMsg(`${featureName} is currently pending UI/vendor integration. ${detail}`);
  }

  async function handleIssueMfa() {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/admin/mfa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "issue" }),
      });
      const data = await safeParseJson<{
        challengeId?: string;
        devPreviewCode?: string;
        error?: { message?: string };
      }>(res);
      if (!res.ok || !data?.challengeId) {
        setErrorMsg(extractApiError(data, "Could not issue MFA code."));
        return;
      }
      setMfaChallengeId(data.challengeId);
      setMfaPreviewCode(data.devPreviewCode ?? null);
      setStatusMsg(
        data.devPreviewCode
          ? "Admin MFA code issued (live Email OTP gateway integration is pending — use the local preview code below)."
          : "Admin MFA code issued."
      );
    } catch {
      setErrorMsg("Network error while issuing MFA code. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleVerifyMfa(e: React.FormEvent) {
    e.preventDefault();
    if (!mfaChallengeId) return;
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/admin/mfa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify",
          challengeId: mfaChallengeId,
          code: mfaCode,
        }),
      });
      const data = await safeParseJson<{ error?: { message?: string } }>(res);
      if (!res.ok) {
        setErrorMsg(extractApiError(data, "MFA verification failed."));
        return;
      }
      setMfaVerified(true);
      setMfaChallengeId(null);
      setMfaPreviewCode(null);
      setMfaCode("");
      await refreshOverview();
      setStatusMsg("Admin MFA verified for this session.");
    } catch {
      setErrorMsg("Network error while verifying MFA code. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleResolveReport(
    reportId: string,
    status: "investigating" | "resolved" | "dismissed"
  ) {
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/admin/reports/${reportId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          resolutionNote: `Updated to ${status} via moderation console.`,
        }),
      });
      const data = await safeParseJson<{ error?: { message?: string } }>(res);
      if (!res.ok) {
        setErrorMsg(extractApiError(data, "Could not update report."));
        return;
      }
      await refreshOverview();
      setStatusMsg(`Report marked ${status}.`);
    } catch {
      setErrorMsg("Network error while updating report. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleUpdateTicket(ticketId: string, status: "assigned" | "resolved") {
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/support/tickets/${ticketId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          resolutionNote: `Support desk marked ticket ${status}.`,
        }),
      });
      const data = await safeParseJson<{ error?: { message?: string } }>(res);
      if (!res.ok) {
        setErrorMsg(extractApiError(data, "Could not update ticket."));
        return;
      }
      await refreshOverview();
      setStatusMsg(`Support ticket marked ${status}.`);
    } catch {
      setErrorMsg("Network error while updating ticket. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleAddCaseNote(caseId: string) {
    const note = (noteByCase[caseId] ?? "").trim();
    if (note.length < 3) {
      setErrorMsg("Enter a follow-up note of at least 3 characters.");
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/matchmaker/cases/${caseId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note, visibility: "customer_visible" }),
      });
      const data = await safeParseJson<{ error?: { message?: string } }>(res);
      if (!res.ok) {
        setErrorMsg(extractApiError(data, "Could not add case note."));
        return;
      }
      setNoteByCase((prev) => ({ ...prev, [caseId]: "" }));
      await refreshOverview();
      setStatusMsg("Matchmaker case note logged.");
    } catch {
      setErrorMsg("Network error while saving case note. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSavePlanPrice(planCode: string) {
    const rupees = Number(priceDrafts[planCode]);
    if (!Number.isFinite(rupees) || rupees < 0) {
      setErrorMsg("Enter a valid non-negative INR amount.");
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/admin/plans/${planCode}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pricePaise: Math.round(rupees * 100) }),
      });
      const data = await safeParseJson<{
        plan?: PlanRecord;
        error?: { message?: string };
      }>(res);
      if (!res.ok || !data?.plan) {
        setErrorMsg(extractApiError(data, "Could not update plan."));
        return;
      }
      setPlans((prev) =>
        prev.map((p) => (p.planCode === planCode ? data.plan! : p))
      );
      await refreshOverview();
      setStatusMsg(`Plan ${planCode} updated to ₹${rupees} and audit-logged.`);
    } catch {
      setErrorMsg("Network error while saving plan price. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Metrics */}
      <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: "Accounts", value: overview.metrics.totalAccounts },
          { label: "Published", value: overview.metrics.publishedProfiles },
          { label: "Open Reports", value: overview.metrics.openReports },
          { label: "Open Tickets", value: overview.metrics.openSupportTickets },
          { label: "Active Subs", value: overview.metrics.activeSubscriptions },
          { label: "Scoped Cases", value: overview.metrics.matchmakerCasesCount },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-gold/30 bg-white p-5 text-center"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-dark">
              {stat.label}
            </p>
            <p className="mt-1 font-heading text-3xl font-semibold text-burgundy">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {statusMsg ? (
        <p
          role="status"
          className="rounded-xl border border-gold/45 bg-white px-4 py-3 text-sm font-medium text-burgundy"
        >
          {statusMsg}
        </p>
      ) : null}

      {errorMsg ? (
        <p
          role="alert"
          className="rounded-xl border border-burgundy/40 bg-ivory px-4 py-3 text-sm font-medium text-burgundy"
        >
          {errorMsg}
        </p>
      ) : null}

      {/* Admin MFA Step-Up */}
      {isSuperAdmin ? (
        <section className="rounded-3xl border border-gold/35 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-burgundy">
              <KeyRound className="h-5 w-5 text-gold-dark" aria-hidden="true" />
              <h2 className="font-heading text-2xl font-semibold">
                Super Admin MFA Step-Up
              </h2>
            </div>
            <span className="rounded-full bg-ivory px-3 py-1 text-xs font-semibold text-burgundy">
              {mfaVerified ? "MFA Verified" : "MFA Required for Plan / CMS Edits"}
            </span>
          </div>

          {!mfaVerified ? (
            <div className="mt-4 space-y-3">
              <button
                type="button"
                disabled={busy}
                onClick={handleIssueMfa}
                className="rounded-full bg-burgundy px-5 py-2 text-xs font-medium text-white hover:bg-burgundy-dark"
              >
                Send Admin MFA OTP
              </button>

              {mfaChallengeId ? (
                <form
                  onSubmit={handleVerifyMfa}
                  className="flex flex-wrap items-center gap-3 rounded-2xl bg-ivory-light p-4"
                >
                  {mfaPreviewCode ? (
                    <span className="text-xs text-burgundy">
                      <strong>[DEV ADAPTER]</strong> MFA Code:{" "}
                      <code className="font-mono font-bold">
                        {mfaPreviewCode}
                      </code>
                    </span>
                  ) : null}
                  <label htmlFor="admin-mfa-otp" className="sr-only">
                    Admin 6-digit MFA OTP code
                  </label>
                  <input
                    id="admin-mfa-otp"
                    type="text"
                    maxLength={6}
                    value={mfaCode}
                    onChange={(e) =>
                      setMfaCode(e.target.value.replace(/\D/g, ""))
                    }
                    placeholder="6-digit OTP"
                    className="w-36 rounded-xl border border-gold/45 bg-white px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={busy || mfaCode.length !== 6}
                    className="rounded-full bg-burgundy px-4 py-2 text-xs font-medium text-white"
                  >
                    Verify MFA
                  </button>
                </form>
              ) : null}
            </div>
          ) : null}
        </section>
      ) : null}

      {/* Configurable Plans (Super Admin) */}
      {isSuperAdmin ? (
        <section className="rounded-3xl border border-gold/35 bg-white p-6">
          <h2 className="font-heading text-2xl font-semibold text-burgundy">
            Configurable Commercial Plans (No Code Deploy Required)
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {plans.map((plan) => (
              <div
                key={plan.planCode}
                className="rounded-2xl border border-gold/25 bg-ivory-light p-4"
              >
                <p className="font-semibold text-burgundy">{plan.planName}</p>
                <p className="text-xs text-charcoal-muted">{plan.planCode}</p>
                <div className="mt-3 flex items-center gap-2">
                  <label
                    htmlFor={`plan-price-${plan.planCode}`}
                    className="text-xs text-charcoal"
                  >
                    INR ₹
                  </label>
                  <input
                    id={`plan-price-${plan.planCode}`}
                    type="number"
                    min={0}
                    step="0.01"
                    value={priceDrafts[plan.planCode] ?? "0"}
                    onChange={(e) =>
                      setPriceDrafts((prev) => ({
                        ...prev,
                        [plan.planCode]: e.target.value,
                      }))
                    }
                    className="w-28 rounded-lg border border-gold/45 bg-white px-2.5 py-1.5 text-sm"
                  />
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleSavePlanPrice(plan.planCode)}
                    className="rounded-full bg-burgundy px-3.5 py-1.5 text-xs font-medium text-white"
                  >
                    Save
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Moderation & Support Queues */}
      <div className="grid gap-8 lg:grid-cols-2">
        {isModerator ? (
          <section className="rounded-3xl border border-gold/35 bg-white p-6">
            <h2 className="font-heading text-2xl font-semibold text-burgundy">
              Moderation Queue ({overview.reports.length})
            </h2>
            {overview.reports.length === 0 ? (
              <p className="mt-2 text-sm text-charcoal-muted">
                No moderation reports in queue.
              </p>
            ) : (
              <ul className="mt-3 space-y-3 text-sm">
                {overview.reports.map((r) => (
                  <li
                    key={r.id}
                    className="space-y-2 rounded-xl bg-ivory-light p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <strong className="text-burgundy">{r.category}</strong>
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold capitalize">
                        {r.status}
                      </span>
                    </div>
                    <p className="text-xs text-charcoal-muted">{r.description}</p>
                    {r.status !== "resolved" && r.status !== "dismissed" ? (
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleResolveReport(r.id, "resolved")}
                          className="rounded-full bg-burgundy px-3 py-1 text-xs text-white"
                        >
                          Resolve
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleResolveReport(r.id, "dismissed")}
                          className="rounded-full border border-burgundy/35 bg-white px-3 py-1 text-xs text-burgundy"
                        >
                          Dismiss
                        </button>
                      </div>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : null}

        {isSupport ? (
          <section className="rounded-3xl border border-gold/35 bg-white p-6">
            <h2 className="font-heading text-2xl font-semibold text-burgundy">
              Support Desk Queue ({overview.tickets.length})
            </h2>
            <p className="mt-1 text-xs text-charcoal-muted">
              Least-privilege policy active: private profile vaults are never
              exposed here.
            </p>
            {overview.tickets.length === 0 ? (
              <p className="mt-3 text-sm text-charcoal-muted">
                No support tickets yet.
              </p>
            ) : (
              <ul className="mt-3 space-y-3 text-sm">
                {overview.tickets.map((t) => (
                  <li
                    key={t.id}
                    className="space-y-2 rounded-xl bg-ivory-light p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <strong className="text-burgundy">{t.subject}</strong>
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold capitalize">
                        {t.status}
                      </span>
                    </div>
                    <p className="text-xs text-charcoal-muted">
                      {t.description}
                    </p>
                    {t.status !== "resolved" && t.status !== "closed" ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleUpdateTicket(t.id, "resolved")}
                        className="rounded-full bg-burgundy px-3 py-1 text-xs text-white"
                      >
                        Mark Resolved
                      </button>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : null}
      </div>

      {/* Matchmaker Assigned Cases */}
      {isMatchmaker ? (
        <section className="rounded-3xl border border-gold/35 bg-white p-6">
          <h2 className="font-heading text-2xl font-semibold text-burgundy">
            Scoped Matchmaker Cases ({overview.matchmakerCases.length})
          </h2>
          {overview.matchmakerCases.length === 0 ? (
            <p className="mt-2 text-sm text-charcoal-muted">
              No cases currently assigned.
            </p>
          ) : (
            <ul className="mt-4 space-y-3 text-sm">
              {overview.matchmakerCases.map((c) => (
                <li
                  key={c.id}
                  className="space-y-2 rounded-2xl bg-ivory-light p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-burgundy">{c.serviceScope}</strong>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold capitalize">
                      {c.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <label
                      htmlFor={`case-note-${c.id}`}
                      className="sr-only"
                    >
                      Follow-up note for {c.serviceScope}
                    </label>
                    <input
                      id={`case-note-${c.id}`}
                      type="text"
                      value={noteByCase[c.id] ?? ""}
                      onChange={(e) =>
                        setNoteByCase((prev) => ({
                          ...prev,
                          [c.id]: e.target.value,
                        }))
                      }
                      placeholder="Add customer-visible follow-up note..."
                      className="min-w-[220px] flex-1 rounded-xl border border-gold/45 bg-white px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleAddCaseNote(c.id)}
                      className="rounded-full bg-burgundy px-4 py-1.5 text-xs font-medium text-white"
                    >
                      Save Note
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}

      {/* Centralized Lookup Management */}
      {isModerator ? (
        <AdminLookupManager canManage={isSuperAdmin} />
      ) : null}

      {/* Pending External Integrations & Upcoming Admin Tools */}
      {isSuperAdmin ? (
        <section className="rounded-3xl border border-gold/35 bg-white p-6">
          <h2 className="font-heading text-2xl font-semibold text-burgundy">
            Pending Integrations &amp; Upcoming Admin Tools
          </h2>
          <p className="mt-1 text-xs text-charcoal-muted">
            Backend provisions and PostgreSQL tables are ready for these
            modules. Click any item to view its current integration status.
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() =>
                handlePendingAdminFeature(
                  "Live Razorpay Gateway Configuration",
                  "Order, receipt, and HMAC webhook verification services are active; live Razorpay vendor keys and client checkout widget will be connected next."
                )
              }
              className="rounded-full border border-gold/50 bg-ivory px-4 py-2 text-xs font-medium text-burgundy hover:bg-gold/20"
            >
              Razorpay Live Gateway (Pending)
            </button>
            <button
              type="button"
              onClick={() =>
                handlePendingAdminFeature(
                  "Live Email, SMS & WhatsApp Gateways",
                  "OTP and privacy-safe notification adapters are provisioned; live Resend/SES, DLT SMS, and WhatsApp Business credentials will be connected next."
                )
              }
              className="rounded-full border border-gold/50 bg-ivory px-4 py-2 text-xs font-medium text-burgundy hover:bg-gold/20"
            >
              Outbound Email / SMS / WhatsApp (Pending)
            </button>
            <button
              type="button"
              onClick={() =>
                handlePendingAdminFeature(
                  "CMS & Consented Testimonial Publisher UI",
                  "The PostgreSQL cms_pages and testimonials tables and backend services are ready; admin publishing forms will be enabled in a future release."
                )
              }
              className="rounded-full border border-gold/50 bg-ivory px-4 py-2 text-xs font-medium text-burgundy hover:bg-gold/20"
            >
              CMS &amp; Testimonial Publisher (Pending)
            </button>
          </div>
        </section>
      ) : null}

      {/* Audit Logs */}
      {overview.auditLogs.length > 0 ? (
        <section className="rounded-3xl border border-gold/35 bg-white p-6">
          <div className="flex items-center gap-2 text-burgundy">
            <ShieldCheck className="h-5 w-5 text-gold-dark" aria-hidden="true" />
            <h2 className="font-heading text-2xl font-semibold">
              Recent Audit Log Trail (No Secrets Logged)
            </h2>
          </div>
          <ul className="mt-4 space-y-1.5 text-xs text-charcoal-muted">
            {overview.auditLogs.slice(0, 20).map((log) => (
              <li
                key={log.id}
                className="flex flex-wrap justify-between gap-2 rounded-lg bg-ivory-light px-3 py-2"
              >
                <span>
                  <strong className="text-burgundy">{log.action}</strong> (
                  {log.targetType ?? "system"})
                </span>
                <span>{formatDateTimeIst(log.createdAt)}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
