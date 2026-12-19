"use client";

import React, { useState } from "react";
import { HeartHandshake, LifeBuoy, Send } from "lucide-react";
import type {
  MatchmakerCaseRecord,
  SupportTicketRecord,
} from "@/types/database";

export function SupportWorkspace({
  initialTickets,
  initialCases,
}: {
  initialTickets: SupportTicketRecord[];
  initialCases: MatchmakerCaseRecord[];
}) {
  const [tickets, setTickets] = useState(initialTickets);
  const [category, setCategory] = useState("account_help");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmitTicket(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/support/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          subject,
          description,
          priority: "normal",
        }),
      });
      const data = (await res.json()) as {
        ticket?: SupportTicketRecord;
        error?: { message?: string };
      };
      if (!res.ok || !data.ticket) {
        setErrorMsg(data.error?.message || "Could not submit ticket.");
        return;
      }
      setTickets((prev) => [data.ticket!, ...prev]);
      setSubject("");
      setDescription("");
      setStatusMsg(
        "Support ticket created. Support agents follow least-privilege rules and cannot view your private profile vault by default."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <section className="space-y-6 lg:col-span-7">
        <form
          onSubmit={handleSubmitTicket}
          className="space-y-4 rounded-3xl border border-gold/35 bg-white p-6 shadow-xs sm:p-8"
        >
          <div className="flex items-center gap-2 text-burgundy">
            <LifeBuoy className="h-5 w-5 text-gold-dark" aria-hidden="true" />
            <h2 className="font-heading text-3xl font-semibold">
              Open a Support Ticket
            </h2>
          </div>

          <div>
            <label
              htmlFor="st-cat"
              className="mb-1 block text-sm font-medium text-burgundy"
            >
              Category
            </label>
            <select
              id="st-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-2.5 text-sm"
            >
              <option value="account_help">Account Help</option>
              <option value="privacy_question">Privacy &amp; Consent</option>
              <option value="billing_and_refund">Billing &amp; Refund</option>
              <option value="assisted_matchmaking">Assisted Matchmaking</option>
              <option value="safety_escalation">Safety Escalation</option>
              <option value="technical_issue">Technical Issue</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="st-subj"
              className="mb-1 block text-sm font-medium text-burgundy"
            >
              Subject
            </label>
            <input
              id="st-subj"
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Brief summary of your question"
              className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="st-desc"
              className="mb-1 block text-sm font-medium text-burgundy"
            >
              Details (Avoid pasting Aadhaar or passwords)
            </label>
            <textarea
              id="st-desc"
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-2.5 text-sm"
            />
          </div>

          {statusMsg ? (
            <p role="status" className="text-sm font-medium text-burgundy">
              {statusMsg}
            </p>
          ) : null}
          {errorMsg ? (
            <p role="alert" className="text-sm font-medium text-burgundy">
              {errorMsg}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-burgundy px-6 py-2.5 text-sm font-medium text-white hover:bg-burgundy-dark disabled:opacity-60"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            Submit Ticket
          </button>
        </form>

        <div className="rounded-3xl border border-gold/35 bg-white p-6 shadow-xs">
          <h3 className="font-heading text-2xl font-semibold text-burgundy">
            Your Support Tickets ({tickets.length})
          </h3>
          {tickets.length === 0 ? (
            <p className="mt-2 text-sm text-charcoal-muted">
              No support tickets submitted yet.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {tickets.map((t) => (
                <li
                  key={t.id}
                  className="rounded-2xl border border-gold/25 bg-ivory-light p-4 text-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-burgundy">{t.subject}</strong>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold capitalize text-burgundy">
                      {t.status}
                    </span>
                  </div>
                  <p className="mt-1 text-charcoal-muted">{t.description}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <aside className="space-y-6 lg:col-span-5">
        <div className="rounded-3xl border border-gold/35 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2 text-burgundy">
            <HeartHandshake
              className="h-5 w-5 text-gold-dark"
              aria-hidden="true"
            />
            <h2 className="font-heading text-2xl font-semibold">
              Your Assisted Matchmaking Cases
            </h2>
          </div>

          {initialCases.length === 0 ? (
            <p className="mt-3 text-sm text-charcoal-muted">
              No active assisted matchmaking case yet. Elite memberships
              automatically open a dedicated matchmaker intake case upon
              verified payment.
            </p>
          ) : (
            <ul className="mt-4 space-y-3 text-sm">
              {initialCases.map((c) => (
                <li
                  key={c.id}
                  className="rounded-2xl border border-gold/25 bg-ivory-light p-4"
                >
                  <p className="font-semibold text-burgundy">{c.serviceScope}</p>
                  <p className="mt-1 text-xs text-charcoal-muted">
                    Status: <strong className="capitalize">{c.status}</strong> ·
                    Curated profiles: {c.curatedProfileIds.length}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
