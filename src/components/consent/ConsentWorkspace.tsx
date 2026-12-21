"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Bell, CheckCircle2, Lock, ShieldCheck, XCircle } from "lucide-react";
import { formatDateTimeIst } from "@/lib/format/date";
import { extractApiError, safeParseJson } from "@/lib/http/client-fetch";
import type {
  ConsentRecord,
  ContactShareField,
  ContactShareRequestRecord,
  NotificationPreferenceRecord,
  PhotoRevealGrantRecord,
} from "@/types/database";
import type { ReleasedContactFields } from "@/services/consent/consent-service";

interface ConsentWorkspaceProps {
  initialDashboard: {
    sentRequests: Array<{
      request: ContactShareRequestRecord;
      counterpartyName: string;
      releasedFields: ReleasedContactFields | null;
    }>;
    receivedRequests: Array<{
      request: ContactShareRequestRecord;
      counterpartyName: string;
    }>;
    photoGrants: Array<{
      grant: PhotoRevealGrantRecord;
      viewerDisplayName: string;
    }>;
    consentLedger: ConsentRecord[];
  };
  initialNotifPrefs: NotificationPreferenceRecord;
}

const FIELD_LABELS: Record<ContactShareField, string> = {
  contact_phone: "Phone Number",
  contact_email: "Email Address",
  exact_address: "Residential Address",
  family_details_private: "Private Family Details",
};

export function ConsentWorkspace({
  initialDashboard,
  initialNotifPrefs,
}: ConsentWorkspaceProps) {
  const [dashboard, setDashboard] = useState(initialDashboard);
  const [notifPrefs, setNotifPrefs] = useState(initialNotifPrefs);
  const [selectedFieldsByReq, setSelectedFieldsByReq] = useState<
    Record<string, ContactShareField[]>
  >({});
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function refresh() {
    try {
      const res = await fetch("/api/consent/contact-requests", {
        cache: "no-store",
      });
      if (res.ok) {
        const next = await safeParseJson<ConsentWorkspaceProps["initialDashboard"]>(res);
        if (next) setDashboard(next);
      }
    } catch {
      // Keep current rendered dashboard on transient refresh failure
    }
  }

  async function handleDecide(
    requestId: string,
    action: "approve" | "decline" | "revoke",
    fallbackFields: ContactShareField[] = []
  ) {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const approvedFields =
        action === "approve"
          ? selectedFieldsByReq[requestId] ?? fallbackFields
          : undefined;
      const res = await fetch(`/api/consent/contact-requests/${requestId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, approvedFields }),
      });
      const data = await safeParseJson<{ error?: { message?: string } }>(res);
      if (!res.ok) {
        setErrorMsg(extractApiError(data, "Could not update consent."));
        return;
      }
      await refresh();
      setStatusMsg(
        action === "revoke"
          ? "Contact-sharing consent revoked immediately."
          : action === "approve"
            ? "Exact approved contact fields released."
            : "Contact-sharing request declined."
      );
    } catch {
      setErrorMsg("Network error while updating consent. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleRevokePhoto(viewerProfileId: string) {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/consent/photo-reveal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ viewerProfileId, action: "revoke" }),
      });
      const data = await safeParseJson<{ error?: { message?: string } }>(res);
      if (!res.ok) {
        setErrorMsg(
          extractApiError(data, "Could not revoke photo reveal access.")
        );
        return;
      }
      await refresh();
      setStatusMsg("Photo reveal access revoked immediately.");
    } catch {
      setErrorMsg("Network error while revoking photo access. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveNotifPrefs(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/notifications/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inAppEnabled: notifPrefs.inAppEnabled,
          emailEnabled: notifPrefs.emailEnabled,
          smsEnabled: notifPrefs.smsEnabled,
          whatsappOptIn: notifPrefs.whatsappOptIn,
        }),
      });
      const data = await safeParseJson<{
        preferences?: NotificationPreferenceRecord;
        error?: { message?: string };
      }>(res);
      if (!res.ok || !data?.preferences) {
        setErrorMsg(
          extractApiError(data, "Could not save notification preferences.")
        );
        return;
      }
      setNotifPrefs(data.preferences);
      const hasExternalEnabled =
        data.preferences.emailEnabled ||
        data.preferences.smsEnabled ||
        data.preferences.whatsappOptIn;
      setStatusMsg(
        hasExternalEnabled
          ? "Notification preferences saved. In-app alerts are active now; live external Email, SMS, and WhatsApp gateway delivery is currently pending integration and will activate automatically once connected."
          : "Notification preferences saved. In-app notifications are active now."
      );
    } catch {
      setErrorMsg(
        "Network error while saving notification preferences. Please try again."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-gold/45 bg-white px-4 py-2 text-xs font-semibold text-burgundy">
          <Lock className="h-4 w-4 text-gold-dark" aria-hidden="true" />
          Exact-Field Mutual Consent &amp; Instant Revocation
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/interests"
            className="inline-flex min-h-[40px] items-center rounded-full border border-burgundy/35 bg-white px-4 py-2 text-xs font-medium text-burgundy hover:bg-ivory"
          >
            Mutual Interests
          </Link>
          <Link
            href="/billing"
            className="inline-flex min-h-[40px] items-center rounded-full bg-burgundy px-4 py-2 text-xs font-medium text-white hover:bg-burgundy-dark"
          >
            Membership &amp; Billing
          </Link>
        </div>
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

      {/* Received Contact Requests */}
      <section className="space-y-4 rounded-3xl border border-gold/35 bg-white p-6 shadow-xs sm:p-8">
        <h2 className="font-heading text-3xl font-semibold text-burgundy">
          Received Contact-Sharing Requests
        </h2>
        {dashboard.receivedRequests.length === 0 ? (
          <p className="text-sm text-charcoal-muted">
            No incoming contact-sharing requests yet.
          </p>
        ) : (
          <div className="space-y-4">
            {dashboard.receivedRequests.map(({ request, counterpartyName }) => {
              const selected =
                selectedFieldsByReq[request.id] ?? request.requestedFields;
              return (
                <article
                  key={request.id}
                  className="rounded-2xl border border-gold/30 bg-ivory-light/70 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-heading text-2xl font-semibold text-burgundy">
                      Request from {counterpartyName}
                    </h3>
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold capitalize text-burgundy">
                      {request.status.replace(/_/g, " ")}
                    </span>
                  </div>

                  {request.status === "pending" ? (
                    <div className="mt-4 space-y-3">
                      <p className="text-xs font-semibold uppercase tracking-wider text-gold-dark">
                        Select exact fields you consent to share:
                      </p>
                      <div className="flex flex-wrap gap-3">
                        {request.requestedFields.map((field) => {
                          const checked = selected.includes(field);
                          return (
                            <label
                              key={field}
                              className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white px-3.5 py-1.5 text-xs font-medium text-charcoal"
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(e) => {
                                  const next = e.target.checked
                                    ? [...selected, field]
                                    : selected.filter((f) => f !== field);
                                  setSelectedFieldsByReq((prev) => ({
                                    ...prev,
                                    [request.id]: next,
                                  }));
                                }}
                                className="accent-burgundy"
                              />
                              {FIELD_LABELS[field]}
                            </label>
                          );
                        })}
                      </div>
                      <div className="flex flex-wrap gap-2 pt-2">
                        <button
                          type="button"
                          disabled={busy || selected.length === 0}
                          onClick={() =>
                            handleDecide(request.id, "approve", selected)
                          }
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-burgundy px-4 py-2 text-xs font-medium text-white hover:bg-burgundy-dark disabled:opacity-50"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Approve Selected Fields
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleDecide(request.id, "decline")}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-burgundy/35 bg-white px-4 py-2 text-xs font-medium text-burgundy"
                        >
                          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          Decline
                        </button>
                      </div>
                    </div>
                  ) : request.status === "approved" ||
                    request.status === "partially_approved" ? (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs text-charcoal-muted">
                        Approved fields:{" "}
                        <strong>
                          {request.approvedFields
                            .map((f) => FIELD_LABELS[f])
                            .join(", ")}
                        </strong>
                      </p>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleDecide(request.id, "revoke")}
                        className="rounded-full border border-burgundy bg-white px-4 py-1.5 text-xs font-semibold text-burgundy hover:bg-burgundy hover:text-white"
                      >
                        Revoke Consent Immediately
                      </button>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Sent Contact Requests & Released Approved Fields */}
      <section className="space-y-4 rounded-3xl border border-gold/35 bg-white p-6 shadow-xs sm:p-8">
        <h2 className="font-heading text-3xl font-semibold text-burgundy">
          Sent Contact Requests &amp; Released Fields
        </h2>
        {dashboard.sentRequests.length === 0 ? (
          <p className="text-sm text-charcoal-muted">
            You have not requested contact details from any matched member yet.
          </p>
        ) : (
          <div className="space-y-4">
            {dashboard.sentRequests.map(
              ({ request, counterpartyName, releasedFields }) => (
                <article
                  key={request.id}
                  className="rounded-2xl border border-gold/30 bg-ivory-light/70 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-heading text-2xl font-semibold text-burgundy">
                      To {counterpartyName}
                    </h3>
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold capitalize text-burgundy">
                      {request.status.replace(/_/g, " ")}
                    </span>
                  </div>
                  {releasedFields ? (
                    <dl className="mt-3 grid gap-2 rounded-xl bg-white p-4 text-sm sm:grid-cols-2">
                      {releasedFields.contact_phone ? (
                        <div>
                          <dt className="text-xs font-semibold text-gold-dark">
                            Approved Phone
                          </dt>
                          <dd className="font-medium text-burgundy">
                            {releasedFields.contact_phone}
                          </dd>
                        </div>
                      ) : null}
                      {releasedFields.contact_email ? (
                        <div>
                          <dt className="text-xs font-semibold text-gold-dark">
                            Approved Email
                          </dt>
                          <dd className="font-medium text-burgundy">
                            {releasedFields.contact_email}
                          </dd>
                        </div>
                      ) : null}
                      {releasedFields.exact_address ? (
                        <div className="sm:col-span-2">
                          <dt className="text-xs font-semibold text-gold-dark">
                            Approved Address
                          </dt>
                          <dd className="text-charcoal">
                            {releasedFields.exact_address}
                          </dd>
                        </div>
                      ) : null}
                      {releasedFields.family_details_private ? (
                        <div className="sm:col-span-2">
                          <dt className="text-xs font-semibold text-gold-dark">
                            Approved Private Family Details
                          </dt>
                          <dd className="mt-1 space-y-1 text-charcoal">
                            {releasedFields.family_details_private
                              .fatherOccupation ? (
                              <p>
                                Father&apos;s Occupation:{" "}
                                {
                                  releasedFields.family_details_private
                                    .fatherOccupation
                                }
                              </p>
                            ) : null}
                            {releasedFields.family_details_private
                              .motherOccupation ? (
                              <p>
                                Mother&apos;s Occupation:{" "}
                                {
                                  releasedFields.family_details_private
                                    .motherOccupation
                                }
                              </p>
                            ) : null}
                            {releasedFields.family_details_private
                              .siblingsSummary ? (
                              <p>
                                Siblings:{" "}
                                {
                                  releasedFields.family_details_private
                                    .siblingsSummary
                                }
                              </p>
                            ) : null}
                            {releasedFields.family_details_private
                              .familyValuesNote ? (
                              <p>
                                Family Values:{" "}
                                {
                                  releasedFields.family_details_private
                                    .familyValuesNote
                                }
                              </p>
                            ) : null}
                            {!releasedFields.family_details_private
                              .fatherOccupation &&
                            !releasedFields.family_details_private
                              .motherOccupation &&
                            !releasedFields.family_details_private
                              .siblingsSummary &&
                            !releasedFields.family_details_private
                              .familyValuesNote ? (
                              <p className="text-charcoal-muted">
                                Approved (no private family notes entered yet).
                              </p>
                            ) : null}
                          </dd>
                        </div>
                      ) : null}
                    </dl>
                  ) : (
                    <p className="mt-2 text-xs text-charcoal-muted">
                      Private contact fields stay locked unless active mutual
                      approval exists.
                    </p>
                  )}
                </article>
              )
            )}
          </div>
        )}
      </section>

      {/* Photo Reveal Grants & Notification Preferences */}
      <div className="grid gap-8 lg:grid-cols-2">
        <section className="rounded-3xl border border-gold/35 bg-white p-6 shadow-xs">
          <h2 className="font-heading text-2xl font-semibold text-burgundy">
            Active Photo Reveal Permissions
          </h2>
          {dashboard.photoGrants.length === 0 ? (
            <p className="mt-3 text-sm text-charcoal-muted">
              No individual photo-reveal permissions granted yet. Photos remain
              blurred by default.
            </p>
          ) : (
            <ul className="mt-4 space-y-2.5 text-sm">
              {dashboard.photoGrants.map(({ grant, viewerDisplayName }) => (
                <li
                  key={grant.id}
                  className="flex items-center justify-between gap-2 rounded-xl bg-ivory-light px-4 py-3"
                >
                  <span>
                    <strong className="text-burgundy">{viewerDisplayName}</strong>{" "}
                    — {grant.status}
                  </span>
                  {grant.status === "active" ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleRevokePhoto(grant.viewerProfileId)}
                      className="rounded-full border border-burgundy/40 bg-white px-3 py-1 text-xs font-medium text-burgundy"
                    >
                      Revoke
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>

        <form
          onSubmit={handleSaveNotifPrefs}
          className="space-y-4 rounded-3xl border border-gold/35 bg-white p-6 shadow-xs"
        >
          <div className="flex items-center gap-2 text-burgundy">
            <Bell className="h-5 w-5 text-gold-dark" aria-hidden="true" />
            <h2 className="font-heading text-2xl font-semibold">
              Privacy-Safe Notification Channels
            </h2>
          </div>
          <p className="text-xs text-charcoal-muted">
            All alerts omit phone numbers, email addresses, and sensitive lock
            screen previews. WhatsApp alerts require your explicit opt-in.
          </p>
          <div className="space-y-2.5 text-sm">
            <label className="flex items-center gap-2.5">
              <input
                type="checkbox"
                checked={notifPrefs.inAppEnabled}
                onChange={(e) =>
                  setNotifPrefs({ ...notifPrefs, inAppEnabled: e.target.checked })
                }
                className="accent-burgundy"
              />
              In-app notifications
            </label>
            <label className="flex flex-wrap items-center gap-2.5">
              <input
                type="checkbox"
                checked={notifPrefs.emailEnabled}
                onChange={(e) =>
                  setNotifPrefs({ ...notifPrefs, emailEnabled: e.target.checked })
                }
                className="accent-burgundy"
              />
              <span>Safe transactional email alerts</span>
              <span className="rounded-full border border-gold/45 bg-ivory px-2 py-0.5 text-[11px] font-medium text-burgundy">
                Gateway pending integration
              </span>
            </label>
            <label className="flex flex-wrap items-center gap-2.5">
              <input
                type="checkbox"
                checked={notifPrefs.smsEnabled}
                onChange={(e) =>
                  setNotifPrefs({ ...notifPrefs, smsEnabled: e.target.checked })
                }
                className="accent-burgundy"
              />
              <span>Safe SMS alerts</span>
              <span className="rounded-full border border-gold/45 bg-ivory px-2 py-0.5 text-[11px] font-medium text-burgundy">
                Gateway pending integration
              </span>
            </label>
            <label className="flex flex-wrap items-center gap-2.5 font-medium text-burgundy">
              <input
                type="checkbox"
                checked={notifPrefs.whatsappOptIn}
                onChange={(e) =>
                  setNotifPrefs({
                    ...notifPrefs,
                    whatsappOptIn: e.target.checked,
                  })
                }
                className="accent-burgundy"
              />
              <span>Explicitly opt in to safe WhatsApp updates (off by default)</span>
              <span className="rounded-full border border-gold/45 bg-ivory px-2 py-0.5 text-[11px] font-medium text-burgundy">
                Gateway pending integration
              </span>
            </label>
          </div>
          {notifPrefs.emailEnabled ||
          notifPrefs.smsEnabled ||
          notifPrefs.whatsappOptIn ? (
            <p className="rounded-xl border border-gold/35 bg-ivory-light px-3.5 py-2.5 text-xs text-charcoal-muted">
              Your external channel choices are saved to your account now. Live
              Email, SMS, and WhatsApp gateway delivery is pending external
              vendor integration; in-app notifications work immediately.
            </p>
          ) : null}
          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-[42px] items-center rounded-full bg-burgundy px-5 py-2 text-xs font-medium text-white hover:bg-burgundy-dark"
          >
            Save Notification Preferences
          </button>
        </form>
      </div>

      {/* Immutable Consent Ledger */}
      <section className="rounded-3xl border border-gold/35 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex items-center gap-2 text-burgundy">
          <ShieldCheck className="h-5 w-5 text-gold-dark" aria-hidden="true" />
          <h2 className="font-heading text-2xl font-semibold">
            Recorded Consent Ledger
          </h2>
        </div>
        <ul className="mt-4 space-y-2 text-xs text-charcoal-muted sm:text-sm">
          {dashboard.consentLedger.slice(0, 15).map((rec) => (
            <li
              key={rec.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-ivory-light px-4 py-2.5"
            >
              <span>
                <strong className="text-burgundy">{rec.purpose}</strong> (v
                {rec.consentVersion}) — <strong>{rec.decision}</strong>
              </span>
              <span>{formatDateTimeIst(rec.occurredAt)}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
