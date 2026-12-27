"use client";

import React, { useState } from "react";
import { Mail, MessageCircle, ShieldCheck } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { useLookups } from "@/hooks/useLookups";

export function ContactComposer() {
  const [name, setName] = useState("");
  const [topic, setTopic] = useState("General Enquiry");
  const { getCategory } = useLookups(["contact_topic"]);
  const topicOptions = getCategory("contact_topic");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [prepared, setPrepared] = useState(false);

  function validate(): boolean {
    if (!name.trim()) {
      setError("Please enter your name so our support team can address you politely.");
      return false;
    }
    if (message.trim().length < 10) {
      setError("Please share a brief message (at least 10 characters).");
      return false;
    }
    setError(null);
    return true;
  }

  function handlePrepare(e: React.FormEvent) {
    e.preventDefault();
    if (validate()) {
      setPrepared(true);
    }
  }

  const emailSubject = encodeURIComponent(
    `[SAANJH Matrimony] ${topic} — from ${name.trim() || "Visitor"}`
  );
  const emailBody = encodeURIComponent(
    `Hello SAANJH Support,\n\nName: ${name.trim()}\nTopic: ${topic}\n\nMessage:\n${message.trim()}\n\n(Sent via SAANJH Matrimony Contact Page)`
  );
  const mailtoHref = `mailto:${SITE_CONFIG.contact.email}?subject=${emailSubject}&body=${emailBody}`;

  const whatsappText = encodeURIComponent(
    `Hello SAANJH Matrimony Support,\nName: ${name.trim()}\nTopic: ${topic}\nMessage: ${message.trim()}`
  );
  const whatsappHref = `https://wa.me/91${SITE_CONFIG.contact.phoneRaw}?text=${whatsappText}`;

  return (
    <div className="rounded-3xl border border-gold/30 bg-white p-6 shadow-sm sm:p-8">
      <h2 className="font-heading text-2xl font-semibold text-burgundy sm:text-3xl">
        Draft a Direct Support Message
      </h2>
      <p className="mt-2 text-sm text-charcoal-muted sm:text-base">
        Compose your message below to open a pre-filled email or WhatsApp
        message directly with our Pune support desk without storing form entries
        on a public server. Signed-in members can also track tickets in Support.
      </p>

      <form onSubmit={handlePrepare} noValidate className="mt-6 space-y-5">
        <div>
          <label
            htmlFor="contact-name"
            className="mb-1.5 block text-sm font-medium text-burgundy"
          >
            Your Name
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setPrepared(false);
            }}
            placeholder="e.g., Meera Deshmukh"
            className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-3 text-base text-charcoal placeholder:text-charcoal-muted/65"
          />
        </div>

        <div>
          <label
            htmlFor="contact-topic"
            className="mb-1.5 block text-sm font-medium text-burgundy"
          >
            Topic
          </label>
          <select
            id="contact-topic"
            name="topic"
            value={topic}
            onChange={(e) => {
              setTopic(e.target.value);
              setPrepared(false);
            }}
            className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-3 text-base text-charcoal"
          >
            {topicOptions.length > 0 ? (
              topicOptions.map((opt) => (
                <option key={opt.id} value={opt.displayValue}>
                  {opt.displayValue}
                </option>
              ))
            ) : (
              <>
                <option value="General Enquiry">General Enquiry</option>
                <option value="Early Registration Interest">
                  Early Registration Interest
                </option>
                <option value="Assisted Matchmaking Consultation">
                  Assisted Matchmaking Consultation
                </option>
                <option value="Family Manager Delegation Question">
                  Family Manager Delegation Question
                </option>
                <option value="Privacy, Safety or Grievance">
                  Privacy, Safety or Grievance
                </option>
              </>
            )}
          </select>
        </div>

        <div>
          <label
            htmlFor="contact-message"
            className="mb-1.5 block text-sm font-medium text-burgundy"
          >
            How can we help?
          </label>
          <textarea
            id="contact-message"
            name="message"
            rows={4}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              setPrepared(false);
            }}
            placeholder="Please avoid including Aadhaar numbers, passwords, or sensitive private documents."
            className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-3 text-base text-charcoal placeholder:text-charcoal-muted/65"
          />
        </div>

        {error ? (
          <p
            role="alert"
            className="rounded-xl border border-burgundy/30 bg-ivory px-4 py-3 text-sm font-medium text-burgundy"
          >
            {error}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-burgundy px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-burgundy-dark sm:text-base"
          >
            Prepare Direct Message
          </button>
        </div>
      </form>

      {prepared ? (
        <div
          aria-live="polite"
          className="mt-6 rounded-2xl border border-gold/45 bg-ivory p-5"
        >
          <div className="flex items-start gap-3">
            <ShieldCheck
              aria-hidden="true"
              className="mt-0.5 h-5 w-5 shrink-0 text-burgundy"
            />
            <div>
              <p className="text-sm font-semibold text-burgundy sm:text-base">
                Your message draft is ready to send via your preferred channel:
              </p>
              <p className="mt-1 text-sm text-charcoal-muted">
                Nothing has been stored on our server. Choose Email or WhatsApp
                below to send directly to SAANJH Support.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <a
                  href={mailtoHref}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-burgundy px-5 py-2.5 text-sm font-medium text-white hover:bg-burgundy-dark"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  Open in Email App
                </a>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-burgundy/35 bg-white px-5 py-2.5 text-sm font-medium text-burgundy hover:bg-ivory-light"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Send via WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
