"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bell,
  CheckCircle2,
  Eye,
  HeartHandshake,
  Lock,
  Send,
  ShieldCheck,
  Undo2,
  XCircle,
} from "lucide-react";
import { formatDateIst, formatDateTimeIst } from "@/lib/format/date";
import { extractApiError, safeParseJson } from "@/lib/http/client-fetch";
import type {
  BlockRecord,
  ContactShareField,
  NotificationRecord,
} from "@/types/database";
import type { EnrichedInterestItem } from "@/services/discovery/discovery-service";

interface InterestsWorkspaceProps {
  initialSent: EnrichedInterestItem[];
  initialReceived: EnrichedInterestItem[];
  initialMutual: EnrichedInterestItem[];
  initialBlocks: Array<{
    block: BlockRecord;
    displayName: string;
    profileCode: string;
  }>;
  initialNotifications: NotificationRecord[];
}

const CONTACT_FIELD_OPTIONS: { value: ContactShareField; label: string }[] = [
  { value: "contact_phone", label: "Phone Number" },
  { value: "contact_email", label: "Email Address" },
  { value: "exact_address", label: "Residential Address" },
  { value: "family_details_private", label: "Private Family Details" },
];

export function InterestsWorkspace({
  initialSent,
  initialReceived,
  initialMutual,
  initialBlocks,
  initialNotifications,
}: InterestsWorkspaceProps) {
  const [tab, setTab] = useState<
    "received" | "sent" | "mutual" | "notifications" | "blocks"
  >("received");
  const [sent, setSent] = useState(initialSent);
  const [received, setReceived] = useState(initialReceived);
  const [mutual, setMutual] = useState(initialMutual);
  const [blocks, setBlocks] = useState(initialBlocks);
  const [notifications, setNotifications] = useState(initialNotifications);

  // Contact-sharing request drawer per mutual match
  const [requestingProfileId, setRequestingProfileId] = useState<string | null>(
    null
  );
  const [selectedFields, setSelectedFields] = useState<ContactShareField[]>([
    "contact_email",
  ]);

  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function refreshAll() {
    try {
      const [intRes, blkRes, notRes] = await Promise.all([
        fetch("/api/interests", { cache: "no-store" }),
        fetch("/api/safety/blocks", { cache: "no-store" }),
        fetch("/api/notifications", { cache: "no-store" }),
      ]);
      if (intRes.ok) {
        const data = await safeParseJson<{
          sent: EnrichedInterestItem[];
          received: EnrichedInterestItem[];
          mutual: EnrichedInterestItem[];
        }>(intRes);
        if (data) {
          setSent(data.sent);
          setReceived(data.received);
          setMutual(data.mutual);
        }
      }
      if (blkRes.ok) {
        const data = await safeParseJson<{
          blocks: InterestsWorkspaceProps["initialBlocks"];
        }>(blkRes);
        if (data?.blocks) {
          setBlocks(data.blocks);
        }
      }
      if (notRes.ok) {
        const data = await safeParseJson<{
          notifications: NotificationRecord[];
        }>(notRes);
        if (data?.notifications) {
          setNotifications(data.notifications);
        }
      }
    } catch {
      // Preserve current lists on transient refresh failure
    }
  }

  async function handleRespond(
    interestId: string,
    action: "accept" | "decline" | "withdraw"
  ) {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/interests/${interestId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await safeParseJson<{
        contactDisclosureNotice?: string;
        error?: { message?: string };
      }>(res);
      if (!res.ok) {
        setErrorMsg(extractApiError(data, "Could not update interest."));
        return;
      }
      await refreshAll();
      setStatusMsg(
        action === "accept"
          ? data?.contactDisclosureNotice ||
              "Interest accepted. Contact details stay hidden until separate mutual approval."
          : `Interest ${action === "decline" ? "declined" : "withdrawn"}.`
      );
    } catch {
      setErrorMsg("Network error while updating interest. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmitContactRequest(recipientProfileId: string) {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/consent/contact-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientProfileId,
          requestedFields: selectedFields,
        }),
      });
      const data = await safeParseJson<{ error?: { message?: string } }>(res);
      if (!res.ok) {
        setErrorMsg(
          extractApiError(data, "Could not submit contact-sharing request.")
        );
        return;
      }
      setRequestingProfileId(null);
      setStatusMsg(
        "Contact-sharing request sent! Track approvals and released fields in your Consent Centre."
      );
    } catch {
      setErrorMsg(
        "Network error while submitting contact request. Please try again."
      );
    } finally {
      setBusy(false);
    }
  }

  async function handlePhotoReveal(
    viewerProfileId: string,
    action: "grant" | "revoke"
  ) {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/consent/photo-reveal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ viewerProfileId, action }),
      });
      const data = await safeParseJson<{ error?: { message?: string } }>(res);
      if (!res.ok) {
        setErrorMsg(
          extractApiError(data, "Could not update photo reveal consent.")
        );
        return;
      }
      setStatusMsg(
        action === "grant"
          ? "Photo reveal permission granted for this match. You can revoke it anytime in Consent Centre."
          : "Photo reveal permission revoked immediately."
      );
    } catch {
      setErrorMsg(
        "Network error while updating photo reveal consent. Please try again."
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleUnblock(targetProfileId: string) {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch(
        `/api/safety/blocks?targetProfileId=${encodeURIComponent(targetProfileId)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        const data = await safeParseJson<{ error?: { message?: string } }>(res);
        setErrorMsg(extractApiError(data, "Could not unblock profile."));
        return;
      }
      await refreshAll();
      setStatusMsg("Profile unblocked.");
    } catch {
      setErrorMsg("Network error while unblocking profile. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleMarkRead(notificationId: string) {
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notificationId }),
      });
      if (!res.ok) {
        const data = await safeParseJson<{ error?: { message?: string } }>(res);
        setErrorMsg(
          extractApiError(data, "Could not mark notification as read.")
        );
        return;
      }
      await refreshAll();
    } catch {
      setErrorMsg("Network error while updating notification.");
    } finally {
      setBusy(false);
    }
  }

  function renderInterestCard(item: EnrichedInterestItem) {
    const { interest, direction, counterparty } = item;
    const isMutual = interest.status === "accepted" && Boolean(counterparty);
    const isRequestPanelOpen =
      isMutual && requestingProfileId === counterparty!.id;

    return (
      <article
        key={interest.id}
        className="rounded-3xl border border-gold/35 bg-white p-6 shadow-xs"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-dark">
              {counterparty?.profileCode ?? "Member"} ·{" "}
              {direction === "received" ? "Received Interest" : "Sent Interest"}
            </p>
            <h3 className="mt-1 font-heading text-2xl font-semibold text-burgundy">
              {counterparty
                ? `${counterparty.displayName}, ${counterparty.ageYears} yrs`
                : "SAANJH Member"}
            </h3>
            {counterparty ? (
              <p className="text-sm text-charcoal-muted">
                {counterparty.city}, {counterparty.state} ·{" "}
                {counterparty.maritalStatus.replace(/_/g, " ")}
              </p>
            ) : null}
          </div>

          <span className="rounded-full bg-ivory px-3.5 py-1 text-xs font-semibold capitalize text-burgundy">
            {interest.status}
          </span>
        </div>

        {interest.message ? (
          <p className="mt-3 rounded-2xl bg-ivory-light p-3.5 text-sm text-charcoal">
            “{interest.message}”
          </p>
        ) : null}

        <p className="mt-3 text-xs text-charcoal-muted">
          Expires: {formatDateIst(interest.expiresAt)}
        </p>

        {isMutual ? (
          <div className="mt-4 space-y-3 rounded-2xl border border-gold/40 bg-ivory p-4">
            <div className="flex items-start gap-2 text-xs text-burgundy">
              <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{item.contactDisclosureNotice}</span>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  setRequestingProfileId(
                    isRequestPanelOpen ? null : counterparty!.id
                  )
                }
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-burgundy px-4 py-1.5 text-xs font-medium text-white hover:bg-burgundy-dark"
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                Request Contact Details
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handlePhotoReveal(counterparty!.id, "grant")}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-burgundy/35 bg-white px-4 py-1.5 text-xs font-medium text-burgundy hover:bg-ivory-light"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                Grant Photo Reveal
              </button>
              <Link
                href="/consent"
                className="inline-flex min-h-[38px] items-center rounded-full border border-gold/50 bg-white px-3.5 py-1.5 text-xs font-medium text-gold-dark hover:text-burgundy"
              >
                Open Consent Centre
              </Link>
            </div>

            {isRequestPanelOpen ? (
              <div className="space-y-3 rounded-xl border border-gold/35 bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-gold-dark">
                  Choose exact contact fields to request:
                </p>
                <div className="flex flex-wrap gap-2">
                  {CONTACT_FIELD_OPTIONS.map((opt) => {
                    const checked = selectedFields.includes(opt.value);
                    return (
                      <label
                        key={opt.value}
                        className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-ivory-light px-3 py-1 text-xs text-charcoal"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            setSelectedFields((prev) =>
                              e.target.checked
                                ? Array.from(new Set([...prev, opt.value]))
                                : prev.filter((f) => f !== opt.value)
                            );
                          }}
                          className="accent-burgundy"
                        />
                        {opt.label}
                      </label>
                    );
                  })}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={busy || selectedFields.length === 0}
                    onClick={() => handleSubmitContactRequest(counterparty!.id)}
                    className="rounded-full bg-burgundy px-4 py-1.5 text-xs font-medium text-white hover:bg-burgundy-dark disabled:opacity-50"
                  >
                    Send Contact Request
                  </button>
                  <button
                    type="button"
                    onClick={() => setRequestingProfileId(null)}
                    className="rounded-full border border-burgundy/30 px-3 py-1.5 text-xs text-burgundy"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-2">
          {direction === "received" && interest.status === "pending" ? (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleRespond(interest.id, "accept")}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-burgundy px-4 py-2 text-xs font-medium text-white hover:bg-burgundy-dark"
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Accept Interest
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleRespond(interest.id, "decline")}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-burgundy/35 bg-white px-4 py-2 text-xs font-medium text-burgundy hover:bg-ivory"
              >
                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Decline
              </button>
            </>
          ) : null}

          {direction === "sent" && interest.status === "pending" ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => handleRespond(interest.id, "withdraw")}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-burgundy/35 bg-white px-4 py-2 text-xs font-medium text-burgundy hover:bg-ivory"
            >
              <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
              Withdraw Interest
            </button>
          ) : null}
        </div>
      </article>
    );
  }

  return (
    <div className="space-y-8">
      <h2 className="sr-only">Interests, Notifications and Blocked Profiles</h2>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Interests and notifications views"
          className="flex flex-wrap gap-2"
        >
          {(
            [
              {
                id: "received",
                label: `Received (${received.length})`,
                icon: HeartHandshake,
              },
              { id: "sent", label: `Sent (${sent.length})`, icon: Send },
              {
                id: "mutual",
                label: `Mutual (${mutual.length})`,
                icon: ShieldCheck,
              },
              {
                id: "notifications",
                label: `Notifications (${notifications.length})`,
                icon: Bell,
              },
              {
                id: "blocks",
                label: `Blocked (${blocks.length})`,
                icon: XCircle,
              },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                onClick={() => setTab(item.id)}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ${
                  tab === item.id
                    ? "bg-burgundy text-white"
                    : "border border-gold/40 bg-white text-charcoal hover:bg-ivory"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/consent"
            className="inline-flex min-h-[42px] items-center rounded-full border border-burgundy/35 bg-white px-4 py-2 text-sm font-medium text-burgundy hover:bg-ivory"
          >
            Consent Centre
          </Link>
          <Link
            href="/discover"
            className="inline-flex min-h-[42px] items-center rounded-full bg-burgundy px-5 py-2 text-sm font-medium text-white hover:bg-burgundy-dark"
          >
            Back to Discover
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

      {tab === "received" ? (
        <div className="space-y-4">
          {received.length === 0 ? (
            <p className="rounded-3xl border border-gold/30 bg-white p-8 text-center text-sm text-charcoal-muted">
              No received interests yet.
            </p>
          ) : (
            received.map(renderInterestCard)
          )}
        </div>
      ) : null}

      {tab === "sent" ? (
        <div className="space-y-4">
          {sent.length === 0 ? (
            <p className="rounded-3xl border border-gold/30 bg-white p-8 text-center text-sm text-charcoal-muted">
              You have not sent any interests yet. Explore Discover to connect.
            </p>
          ) : (
            sent.map(renderInterestCard)
          )}
        </div>
      ) : null}

      {tab === "mutual" ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-burgundy/25 bg-ivory p-4 text-sm text-burgundy">
            <strong>Privacy Guarantee:</strong> Accepting an interest
            establishes mutual openness only — it never shares phone numbers or
            email addresses. Use <strong>Request Contact Details</strong> below
            or visit your{" "}
            <Link href="/consent" className="underline underline-offset-4">
              Consent Centre
            </Link>{" "}
            to approve exact fields or revoke access anytime.
          </div>
          {mutual.length === 0 ? (
            <p className="rounded-3xl border border-gold/30 bg-white p-8 text-center text-sm text-charcoal-muted">
              No mutual accepted interests yet.
            </p>
          ) : (
            mutual.map(renderInterestCard)
          )}
        </div>
      ) : null}

      {tab === "notifications" ? (
        <div className="space-y-3">
          {notifications.length === 0 ? (
            <p className="rounded-3xl border border-gold/30 bg-white p-8 text-center text-sm text-charcoal-muted">
              No notifications yet.
            </p>
          ) : (
            notifications.map((n) => (
              <article
                key={n.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold/30 bg-white p-5"
              >
                <div>
                  <p className="font-semibold text-burgundy">
                    {n.safePayload.title}
                  </p>
                  <p className="mt-1 text-sm text-charcoal-muted">
                    {n.safePayload.body}
                  </p>
                  <p className="mt-1 text-xs text-charcoal-muted">
                    {formatDateTimeIst(n.createdAt)} · Status: {n.status}
                  </p>
                </div>
                {n.status !== "read" ? (
                  <button
                    type="button"
                    onClick={() => handleMarkRead(n.id)}
                    className="rounded-full border border-burgundy/35 px-4 py-1.5 text-xs font-medium text-burgundy hover:bg-ivory"
                  >
                    Mark Read
                  </button>
                ) : null}
              </article>
            ))
          )}
        </div>
      ) : null}

      {tab === "blocks" ? (
        <div className="space-y-3">
          {blocks.length === 0 ? (
            <p className="rounded-3xl border border-gold/30 bg-white p-8 text-center text-sm text-charcoal-muted">
              You have not blocked any profiles.
            </p>
          ) : (
            blocks.map((entry) => (
              <div
                key={entry.block.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold/30 bg-white p-5"
              >
                <div>
                  <p className="font-semibold text-burgundy">
                    {entry.displayName} ({entry.profileCode})
                  </p>
                  <p className="text-xs text-charcoal-muted">
                    Blocked on {formatDateIst(entry.block.createdAt)}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleUnblock(entry.block.blockedProfileId)}
                  className="rounded-full border border-burgundy/35 px-4 py-1.5 text-xs font-medium text-burgundy hover:bg-ivory"
                >
                  Unblock
                </button>
              </div>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}
