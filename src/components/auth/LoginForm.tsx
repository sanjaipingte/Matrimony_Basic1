"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { extractApiError, safeParseJson } from "@/lib/http/client-fetch";

export function LoginForm({
  verificationDisabled = false,
}: {
  verificationDisabled?: boolean;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const payload = await safeParseJson<{
        account?: { accountStatus?: string };
        error?: { message?: string };
      }>(res);
      if (!res.ok) {
        setError(extractApiError(payload, "Invalid email or password."));
        return;
      }

      window.dispatchEvent(new Event("saanjh:session-updated"));
      if (payload?.account?.accountStatus === "pending_verification") {
        router.push("/verify");
      } else {
        router.push("/onboarding");
      }
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-3xl border border-gold/35 bg-white p-6 shadow-sm sm:p-8"
      noValidate
    >
      {verificationDisabled ? (
        <div
          role="status"
          className="rounded-2xl border border-gold/45 bg-ivory px-4 py-3 text-xs text-charcoal sm:text-sm"
        >
          <strong className="text-burgundy">
            Sign In Verification Temporarily Disabled:
          </strong>{" "}
          Verification checks are disabled for now and will be enabled later.
          Enter your email and password to sign in and save your access details
          in the database.
        </div>
      ) : null}

      <div>
        <label
          htmlFor="login-email"
          className="mb-1.5 block text-sm font-medium text-burgundy"
        >
          Email Address
        </label>
        <input
          id="login-email"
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
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label
            htmlFor="login-password"
            className="block text-sm font-medium text-burgundy"
          >
            Password
          </label>
          <Link
            href="/recover-account"
            className="text-xs font-medium text-gold-dark underline underline-offset-4 hover:text-burgundy"
          >
            Forgot password?
          </Link>
        </div>
        <div className="relative">
          <input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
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
        <LogIn className="h-4 w-4" aria-hidden="true" />
        {submitting ? "Signing In..." : "Sign In"}
      </button>

      <div className="border-t border-gold/25 pt-4 text-center text-sm text-charcoal-muted">
        New to SAANJH?{" "}
        <Link
          href="/register"
          className="font-medium text-burgundy underline underline-offset-4"
        >
          Create Your Free Profile
        </Link>
      </div>
    </form>
  );
}
