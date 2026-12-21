"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, KeyRound } from "lucide-react";
import { extractApiError, safeParseJson } from "@/lib/http/client-fetch";

interface RecoveryChallengeState {
  challengeId: string;
  maskedTarget: string;
  expiresAt: string;
  adapterMode: "development" | "provider";
  providerNotice: string;
  devPreviewCode?: string;
}

export function RecoverAccountForm() {
  const [email, setEmail] = useState("");
  const [challenge, setChallenge] = useState<RecoveryChallengeState | null>(
    null
  );
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleRequestCode(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/auth/recovery/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const payload = await safeParseJson<
        RecoveryChallengeState & { error?: { message?: string } }
      >(res);
      if (!res.ok || !payload?.challengeId) {
        setError(extractApiError(payload, "Could not send recovery code."));
        return;
      }
      setChallenge(payload);
    } catch {
      setError("Network error while requesting recovery code.");
    } finally {
      setBusy(false);
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    if (!challenge) return;
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/auth/recovery/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          challengeId: challenge.challengeId,
          code,
          newPassword,
        }),
      });
      const payload = await safeParseJson<{
        message?: string;
        error?: { message?: string };
      }>(res);
      if (!res.ok) {
        setError(extractApiError(payload, "Could not reset password."));
        return;
      }
      setSuccessMessage(
        payload?.message || "Password updated. You may now sign in."
      );
      setChallenge(null);
    } catch {
      setError("Network error while resetting password.");
    } finally {
      setBusy(false);
    }
  }

  if (successMessage) {
    return (
      <div className="rounded-3xl border border-gold/35 bg-white p-7 text-center shadow-sm">
        <CheckCircle2
          className="mx-auto h-10 w-10 text-burgundy"
          aria-hidden="true"
        />
        <h2 className="mt-4 font-heading text-3xl font-semibold text-burgundy">
          Password Reset Complete
        </h2>
        <p className="mt-2 text-base text-charcoal-muted">{successMessage}</p>
        <Link
          href="/login"
          className="mt-6 inline-flex min-h-[46px] items-center justify-center rounded-full bg-burgundy px-6 py-3 text-sm font-medium text-white hover:bg-burgundy-dark"
        >
          Continue to Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 rounded-3xl border border-gold/35 bg-white p-6 shadow-sm sm:p-8">
      {!challenge ? (
        <form onSubmit={handleRequestCode} className="space-y-5" noValidate>
          <div>
            <label
              htmlFor="recover-email"
              className="mb-1.5 block text-sm font-medium text-burgundy"
            >
              Registered Email Address
            </label>
            <input
              id="recover-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-3 text-base text-charcoal"
            />
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-xl border border-burgundy/35 bg-ivory px-4 py-3 text-sm font-medium text-burgundy"
            >
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-burgundy px-6 py-3 text-base font-medium text-white hover:bg-burgundy-dark disabled:opacity-60"
          >
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            {busy ? "Sending Recovery Code..." : "Send 6-Digit Recovery OTP"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleResetPassword} className="space-y-5" noValidate>
          <div className="rounded-2xl border border-gold/40 bg-ivory p-4 text-sm text-charcoal">
            <p>
              Recovery OTP issued for <strong>{challenge.maskedTarget}</strong>.
              Expires in 5 minutes (max 5 attempts).
            </p>
            {challenge.adapterMode === "development" &&
            challenge.devPreviewCode ? (
              <p className="mt-2 rounded-xl bg-white px-3 py-2 text-xs text-burgundy">
                <strong>Pending Live Email Gateway (Dev Preview):</strong>{" "}
                {challenge.providerNotice} Code:{" "}
                <code className="font-mono text-sm font-bold">
                  {challenge.devPreviewCode}
                </code>
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="recover-code"
              className="mb-1.5 block text-sm font-medium text-burgundy"
            >
              6-Digit Recovery Code
            </label>
            <input
              id="recover-code"
              type="text"
              inputMode="numeric"
              maxLength={6}
              required
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              placeholder="123456"
              className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-3 text-base tracking-[0.25em] text-charcoal"
            />
          </div>

          <div>
            <label
              htmlFor="recover-new-password"
              className="mb-1.5 block text-sm font-medium text-burgundy"
            >
              New Password
            </label>
            <input
              id="recover-new-password"
              type="password"
              required
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 10 characters, upper, lower & number"
              className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-3 text-base text-charcoal"
            />
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-xl border border-burgundy/35 bg-ivory px-4 py-3 text-sm font-medium text-burgundy"
            >
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-burgundy px-6 py-3 text-base font-medium text-white hover:bg-burgundy-dark disabled:opacity-60"
          >
            {busy ? "Resetting Password..." : "Verify OTP & Update Password"}
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setChallenge(null);
              setCode("");
              setError(null);
            }}
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-burgundy/35 bg-white px-5 py-2.5 text-sm font-medium text-burgundy hover:bg-ivory disabled:opacity-60"
          >
            Request New Code / Use Different Email
          </button>
        </form>
      )}

      <div className="border-t border-gold/25 pt-4 text-center text-sm text-charcoal-muted">
        <Link
          href="/login"
          className="font-medium text-burgundy underline underline-offset-4"
        >
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}
