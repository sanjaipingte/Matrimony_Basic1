"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Mail, Phone, ShieldAlert } from "lucide-react";
import { extractApiError, safeParseJson } from "@/lib/http/client-fetch";
import type { SafeAccountSummary } from "@/services/auth/auth-service";
import type { OtpChannel } from "@/types/database";

interface IssuedChallenge {
  challengeId: string;
  channel: OtpChannel;
  maskedTarget: string;
  expiresAt: string;
  resendAvailableAt: string;
  adapterMode: "development" | "provider";
  providerNotice: string;
  devPreviewCode?: string;
}

export function VerifyChannelsPanel({
  initialAccount,
  verificationDisabled = false,
}: {
  initialAccount: SafeAccountSummary;
  verificationDisabled?: boolean;
}) {
  const [account, setAccount] = useState<SafeAccountSummary>(initialAccount);
  const [challenges, setChallenges] = useState<
    Partial<Record<OtpChannel, IssuedChallenge>>
  >({});
  const [codes, setCodes] = useState<Record<OtpChannel, string>>({
    email: "",
    phone: "",
  });
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busyChannel, setBusyChannel] = useState<OtpChannel | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const hasActiveCooldown = Object.values(challenges).some(
    (c) => c && Date.parse(c.resendAvailableAt) > nowMs
  );

  useEffect(() => {
    // QA-43: Only tick the 1-second timer while an active OTP resend cooldown is counting down
    if (!hasActiveCooldown) return;
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [hasActiveCooldown]);

  async function handleSendOtp(channel: OtpChannel) {
    setErrorMsg(null);
    setStatusMsg(null);
    if (channel === "phone" && !account.phoneMasked) {
      setErrorMsg(
        "No mobile number is registered on this account. Please verify your email channel or add a phone number first."
      );
      return;
    }
    setBusyChannel(channel);
    try {
      const purpose = channel === "email" ? "verify_email" : "verify_phone";
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel, purpose }),
      });
      const payload = await safeParseJson<
        IssuedChallenge & { error?: { message?: string } }
      >(res);
      if (!res.ok || !payload?.challengeId) {
        setErrorMsg(
          extractApiError(payload, "Could not send verification code.")
        );
        return;
      }
      setNowMs(new Date().getTime());
      setChallenges((prev) => ({ ...prev, [channel]: payload }));
      setStatusMsg(
        payload.adapterMode === "development"
          ? `6-digit verification code issued for ${payload.maskedTarget}. Live ${channel === "email" ? "Email" : "SMS"} gateway integration is pending — use the local preview code below.`
          : `6-digit verification code issued for ${payload.maskedTarget}.`
      );
    } catch {
      setErrorMsg("Network error while sending OTP.");
    } finally {
      setBusyChannel(null);
    }
  }

  async function handleVerifyOtp(channel: OtpChannel, e: React.FormEvent) {
    e.preventDefault();
    const active = challenges[channel];
    if (!active) return;

    setErrorMsg(null);
    setStatusMsg(null);
    setBusyChannel(channel);
    try {
      const purpose = channel === "email" ? "verify_email" : "verify_phone";
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          challengeId: active.challengeId,
          channel,
          purpose,
          code: codes[channel],
        }),
      });
      const payload = await safeParseJson<{
        account?: SafeAccountSummary;
        message?: string;
        error?: { message?: string };
      }>(res);
      if (!res.ok) {
        setErrorMsg(extractApiError(payload, "Verification failed."));
        return;
      }
      if (payload?.account) {
        setAccount(payload.account);
        window.dispatchEvent(new Event("saanjh:session-updated"));
      }
      setChallenges((prev) => {
        const next = { ...prev };
        delete next[channel];
        return next;
      });
      setCodes((prev) => ({ ...prev, [channel]: "" }));
      setStatusMsg(payload?.message || "Channel verified.");
    } catch {
      setErrorMsg("Network error while verifying OTP.");
    } finally {
      setBusyChannel(null);
    }
  }

  function renderChannelCard(channel: OtpChannel) {
    const isEmail = channel === "email";
    const verified = isEmail ? account.emailVerified : account.phoneVerified;
    const label = isEmail ? "Email Channel" : "Mobile Phone Channel";
    const targetDisplay = isEmail
      ? account.email
      : account.phoneMasked || "Not provided";
    const active = challenges[channel];
    const cooldownSeconds = active
      ? Math.max(0, Math.ceil((Date.parse(active.resendAvailableAt) - nowMs) / 1000))
      : 0;

    return (
      <article
        key={channel}
        className="rounded-3xl border border-gold/35 bg-white p-6 shadow-xs"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-ivory text-burgundy">
              {isEmail ? (
                <Mail className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Phone className="h-5 w-5" aria-hidden="true" />
              )}
            </span>
            <div>
              <h2 className="font-heading text-2xl font-semibold text-burgundy">
                {label}
              </h2>
              <p className="text-sm text-charcoal-muted">{targetDisplay}</p>
            </div>
          </div>

          <span
            className={`rounded-full px-3.5 py-1 text-xs font-semibold ${
              verified
                ? "bg-burgundy text-white"
                : "border border-gold/50 bg-ivory text-burgundy"
            }`}
          >
            {verified ? "Verified" : "Pending"}
          </span>
        </div>

        {verified ? (
          <p className="mt-5 flex items-center gap-2 text-sm text-burgundy">
            <CheckCircle2 className="h-4 w-4 text-gold-dark" aria-hidden="true" />
            Channel control verified via OTP.
          </p>
        ) : (
          <div className="mt-5 space-y-4">
            <button
              type="button"
              disabled={busyChannel === channel || cooldownSeconds > 0}
              onClick={() => handleSendOtp(channel)}
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-burgundy/40 bg-ivory-light px-5 py-2.5 text-sm font-medium text-burgundy hover:bg-ivory disabled:opacity-60"
            >
              {busyChannel === channel
                ? "Sending..."
                : cooldownSeconds > 0
                  ? `Resend available in ${cooldownSeconds}s`
                  : active
                    ? "Resend 6-Digit OTP"
                    : `Send ${isEmail ? "Email" : "Phone"} OTP`}
            </button>

            {active ? (
              <form
                onSubmit={(e) => handleVerifyOtp(channel, e)}
                className="space-y-3 rounded-2xl border border-gold/30 bg-ivory-light/80 p-4"
              >
                {active.adapterMode === "development" && active.devPreviewCode ? (
                  <p className="rounded-xl border border-gold/40 bg-white px-3 py-2 text-xs text-burgundy">
                    <strong>Pending Live Gateway (Dev Preview):</strong>{" "}
                    {active.providerNotice} Code:{" "}
                    <code className="font-mono text-sm font-bold">
                      {active.devPreviewCode}
                    </code>
                  </p>
                ) : null}

                <div>
                  <label
                    htmlFor={`otp-${channel}`}
                    className="mb-1 block text-xs font-semibold uppercase tracking-wider text-gold-dark"
                  >
                    Enter 6-Digit Code
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <input
                      id={`otp-${channel}`}
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={codes[channel]}
                      onChange={(e) =>
                        setCodes((prev) => ({
                          ...prev,
                          [channel]: e.target.value.replace(/\D/g, ""),
                        }))
                      }
                      placeholder="000000"
                      className="w-40 rounded-xl border border-gold/45 bg-white px-4 py-2.5 text-base tracking-[0.22em] text-charcoal"
                    />
                    <button
                      type="submit"
                      disabled={busyChannel === channel || codes[channel].length !== 6}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-burgundy px-5 py-2.5 text-sm font-medium text-white hover:bg-burgundy-dark disabled:opacity-60"
                    >
                      Verify Code
                    </button>
                  </div>
                </div>
              </form>
            ) : null}
          </div>
        )}
      </article>
    );
  }

  const isActive = account.accountStatus === "active";

  return (
    <div className="space-y-6">
      {verificationDisabled ? (
        <div
          role="status"
          className="rounded-2xl border border-gold/50 bg-white px-5 py-4 text-sm text-charcoal shadow-xs"
        >
          <strong className="text-burgundy">
            Verification Temporarily Disabled:
          </strong>{" "}
          Email and mobile OTP verification is currently disabled and will be
          enabled later. Your account is already active and saved in the
          database — you can proceed directly to Onboarding or your Profile.
        </div>
      ) : null}

      <div className="flex items-start gap-3 rounded-2xl border border-gold/40 bg-ivory p-4 text-sm text-charcoal">
        <ShieldAlert
          className="mt-0.5 h-5 w-5 shrink-0 text-burgundy"
          aria-hidden="true"
        />
        <p>
          <strong>Honest Scope:</strong> OTP verification confirms control of
          your email or mobile channel only — it does not verify legal identity.
          Verify at least one channel to activate your account and unlock
          profile submission.
        </p>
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

      <div className="grid gap-6 md:grid-cols-2">
        {renderChannelCard("email")}
        {renderChannelCard("phone")}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-gold/30 bg-white p-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gold-dark">
            Account Lifecycle Status
          </p>
          <p className="mt-1 font-heading text-2xl font-semibold text-burgundy">
            {isActive ? "Active (Channel Verified)" : "Pending Verification"}
          </p>
        </div>

        <Link
          href="/onboarding"
          className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-burgundy px-6 py-3 text-sm font-medium text-white hover:bg-burgundy-dark"
        >
          {isActive
            ? "Continue to Onboarding"
            : "Save Onboarding Draft While Pending"}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
