"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, ShieldCheck, UserCheck, Users } from "lucide-react";
import { extractApiError, safeParseJson } from "@/lib/http/client-fetch";
import type { OnboardingMode } from "@/types/database";

interface RegisterFormProps {
  initialMode?: OnboardingMode;
  verificationDisabled?: boolean;
}

export function RegisterForm({
  initialMode = "individual",
  verificationDisabled = false,
}: RegisterFormProps) {
  const router = useRouter();
  const [onboardingMode, setOnboardingMode] =
    useState<OnboardingMode>(initialMode);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [adultConfirmed, setAdultConfirmed] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          dateOfBirth,
          password,
          onboardingMode,
          adultConfirmed,
          acceptedTerms,
          acceptedPrivacy,
        }),
      });
      const payload = await safeParseJson<{
        account?: { accountStatus?: string };
        error?: { message?: string };
      }>(res);
      if (!res.ok) {
        setError(extractApiError(payload, "Could not complete registration."));
        return;
      }
      window.dispatchEvent(new Event("saanjh:session-updated"));
      if (payload?.account?.accountStatus === "active") {
        router.push("/onboarding");
      } else {
        router.push("/verify");
      }
      router.refresh();
    } catch {
      setError("Network error while registering. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-3xl border border-gold/35 bg-white p-6 shadow-sm sm:p-8"
      noValidate
    >
      {verificationDisabled ? (
        <div
          role="status"
          className="rounded-2xl border border-gold/45 bg-ivory px-4 py-3 text-xs text-charcoal sm:text-sm"
        >
          <strong className="text-burgundy">
            Verification Temporarily Disabled:
          </strong>{" "}
          Email and mobile OTP verification is disabled for now and will be
          enabled later. Completing this form saves and activates your free
          profile directly in the database.
        </div>
      ) : null}

      <div>
        <span className="block text-sm font-semibold text-burgundy">
          How are you joining SAANJH?
        </span>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setOnboardingMode("individual")}
            aria-pressed={onboardingMode === "individual"}
            className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition-colors ${
              onboardingMode === "individual"
                ? "border-burgundy bg-ivory text-burgundy"
                : "border-gold/35 bg-ivory-light/50 text-charcoal hover:bg-ivory/70"
            }`}
          >
            <UserCheck className="mt-0.5 h-5 w-5 shrink-0 text-gold-dark" aria-hidden="true" />
            <span>
              <strong className="block text-sm font-semibold">
                Individual Adult Profile
              </strong>
              <span className="mt-0.5 block text-xs text-charcoal-muted">
                Joining for yourself (first marriage or remarriage). You may
                optionally invite a family manager later.
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => setOnboardingMode("family_manager")}
            aria-pressed={onboardingMode === "family_manager"}
            className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition-colors ${
              onboardingMode === "family_manager"
                ? "border-burgundy bg-ivory text-burgundy"
                : "border-gold/35 bg-ivory-light/50 text-charcoal hover:bg-ivory/70"
            }`}
          >
            <Users className="mt-0.5 h-5 w-5 shrink-0 text-gold-dark" aria-hidden="true" />
            <span>
              <strong className="block text-sm font-semibold">
                Family Manager Account
              </strong>
              <span className="mt-0.5 block text-xs text-charcoal-muted">
                Separate login to help an adult family member once they
                explicitly approve your delegation.
              </span>
            </span>
          </button>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="reg-fullname"
            className="mb-1.5 block text-sm font-medium text-burgundy"
          >
            Your Full Name
          </label>
          <input
            id="reg-fullname"
            name="fullName"
            type="text"
            required
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g., Ananya Kulkarni"
            className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-3 text-base text-charcoal"
          />
        </div>

        <div>
          <label
            htmlFor="reg-dob"
            className="mb-1.5 block text-sm font-medium text-burgundy"
          >
            Date of Birth (18+ Adults Only)
          </label>
          <input
            id="reg-dob"
            name="dateOfBirth"
            type="date"
            required
            value={dateOfBirth}
            onChange={(e) => setDateOfBirth(e.target.value)}
            className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-3 text-base text-charcoal"
          />
          <p className="mt-1 text-xs text-charcoal-muted">
            Kept private — other members see calculated age only.
          </p>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="reg-email"
            className="mb-1.5 block text-sm font-medium text-burgundy"
          >
            Email Address
          </label>
          <input
            id="reg-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-3 text-base text-charcoal"
          />
        </div>

        <div>
          <label
            htmlFor="reg-phone"
            className="mb-1.5 block text-sm font-medium text-burgundy"
          >
            Indian Mobile Number
          </label>
          <input
            id="reg-phone"
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="10-digit mobile number"
            className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-3 text-base text-charcoal"
          />
          <p className="mt-1 text-xs text-charcoal-muted">
            Private by default; never revealed without mutual consent.
          </p>
        </div>
      </div>

      <div>
        <label
          htmlFor="reg-password"
          className="mb-1.5 block text-sm font-medium text-burgundy"
        >
          Create Password
        </label>
        <div className="relative">
          <input
            id="reg-password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 10 characters, upper, lower & number"
            className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-3 pr-12 text-base text-charcoal"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-charcoal-muted hover:text-burgundy"
          >
            {showPassword ? (
              <EyeOff className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Eye className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <fieldset className="space-y-3 rounded-2xl border border-gold/30 bg-ivory-light/70 p-4 sm:p-5">
        <legend className="px-1 text-xs font-semibold uppercase tracking-wider text-gold-dark">
          Eligibility &amp; Explicit Consent
        </legend>

        <label className="flex items-start gap-3 text-sm text-charcoal">
          <input
            type="checkbox"
            checked={adultConfirmed}
            onChange={(e) => setAdultConfirmed(e.target.checked)}
            className="mt-1 h-4 w-4 accent-burgundy"
          />
          <span>
            I confirm I am an eligible adult (18+ years) and understand that
            SAANJH does not collect Aadhaar by default.
          </span>
        </label>

        <label className="flex items-start gap-3 text-sm text-charcoal">
          <input
            type="checkbox"
            checked={acceptedTerms}
            onChange={(e) => setAcceptedTerms(e.target.checked)}
            className="mt-1 h-4 w-4 accent-burgundy"
          />
          <span>
            I accept the{" "}
            <Link
              href="/terms"
              target="_blank"
              className="font-medium text-burgundy underline underline-offset-4"
            >
              Terms of Service (v1.0)
            </Link>{" "}
            and understand OTP verifies channel control only, not legal
            identity.
          </span>
        </label>

        <label className="flex items-start gap-3 text-sm text-charcoal">
          <input
            type="checkbox"
            checked={acceptedPrivacy}
            onChange={(e) => setAcceptedPrivacy(e.target.checked)}
            className="mt-1 h-4 w-4 accent-burgundy"
          />
          <span>
            I accept the{" "}
            <Link
              href="/privacy-policy"
              target="_blank"
              className="font-medium text-burgundy underline underline-offset-4"
            >
              Privacy Policy (v1.0)
            </Link>{" "}
            and mutual-consent contact-sharing rules.
          </span>
        </label>
      </fieldset>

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
        disabled={submitting}
        className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-burgundy px-6 py-3.5 text-base font-medium text-white transition-colors hover:bg-burgundy-dark disabled:opacity-60"
      >
        <Lock className="h-4 w-4" aria-hidden="true" />
        {submitting
          ? "Saving Free Profile..."
          : verificationDisabled
            ? "Create Your Free Profile"
            : "Create Account & Continue to OTP Verification"}
      </button>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gold/25 pt-4 text-sm text-charcoal-muted">
        <span className="inline-flex items-center gap-1.5 text-xs">
          <ShieldCheck className="h-4 w-4 text-gold-dark" aria-hidden="true" />
          {verificationDisabled
            ? "OTP verification is disabled for now — your free profile saves immediately."
            : "Unverified accounts stay in draft until OTP verification."}
        </span>
        <Link
          href="/login"
          className="font-medium text-burgundy underline underline-offset-4"
        >
          Already registered? Sign In
        </Link>
      </div>
    </form>
  );
}
