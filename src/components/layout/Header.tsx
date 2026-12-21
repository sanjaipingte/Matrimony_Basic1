"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Menu, ShieldCheck, X } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { safeParseJson } from "@/lib/http/client-fetch";
import { BrandMark } from "@/components/ui/BrandMark";
import { ButtonLink } from "@/components/ui/ButtonLink";

interface HeaderSessionAccount {
  userId: string;
  fullName: string;
  accountStatus: string;
  roles: string[];
}

const PUBLIC_DESKTOP_NAV = [
  { label: "About", href: "/about" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Membership", href: "/membership" },
  { label: "Assisted", href: "/assisted-matchmaking" },
  { label: "Safety & FAQs", href: "/safety" },
  { label: "Contact", href: "/contact" },
];

const MEMBER_NAV = [
  { label: "Profile", href: "/profile" },
  { label: "Discover", href: "/discover" },
  { label: "Interests", href: "/interests" },
  { label: "Consent", href: "/consent" },
  { label: "Billing", href: "/billing" },
  { label: "Support", href: "/support" },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [account, setAccount] = useState<HeaderSessionAccount | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);

  const loadSession = useCallback(() => {
    let active = true;
    fetch("/api/auth/session", { cache: "no-store" })
      .then((res) =>
        res.ok
          ? safeParseJson<{
              authenticated?: boolean;
              account?: HeaderSessionAccount | null;
            }>(res)
          : null
      )
      .then((data) => {
          if (!active) return;
          setAccount(data?.authenticated && data.account ? data.account : null);
        }
      )
      .catch(() => {
        if (active) setAccount(null);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return loadSession();
  }, [pathname, loadSession]);

  useEffect(() => {
    // QA-31: Refresh header account badge immediately on OTP verification / auth changes
    function handleSessionUpdated() {
      loadSession();
    }
    window.addEventListener("saanjh:session-updated", handleSessionUpdated);
    return () =>
      window.removeEventListener(
        "saanjh:session-updated",
        handleSessionUpdated
      );
  }, [loadSession]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && mobileOpen) {
        setMobileOpen(false);
        menuButtonRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Proceed to clear local UI state and redirect even on transient network error
    } finally {
      setAccount(null);
      setMobileOpen(false);
      setSigningOut(false);
      window.dispatchEvent(new Event("saanjh:session-updated"));
      router.push("/login");
      router.refresh();
    }
  }

  const isStaff = Boolean(
    account?.roles?.some((r) =>
      ["super_admin", "moderator", "matchmaker", "support_agent"].includes(r)
    )
  );

  const activeNavItems = account
    ? isStaff
      ? [...MEMBER_NAV, { label: "Admin", href: "/admin" }]
      : MEMBER_NAV
    : PUBLIC_DESKTOP_NAV;

  return (
    <header className="sticky top-0 z-40 border-b border-gold/25 bg-ivory-light/95 backdrop-blur-md">
      <div className="saanjh-container flex h-20 items-center justify-between gap-3">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 rounded-lg py-1"
          aria-label={`${SITE_CONFIG.brandName} — Home`}
        >
          <BrandMark size={38} />
          <span className="flex flex-col">
            <span className="font-display text-2xl font-semibold tracking-wide text-burgundy leading-none">
              {SITE_CONFIG.shortName}
            </span>
            <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.22em] text-gold-dark">
              Matrimony
            </span>
          </span>
        </Link>

        <nav
          aria-label={account ? "Member navigation" : "Primary navigation"}
          className="hidden lg:flex lg:items-center lg:gap-1"
        >
          {activeNavItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname?.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-ivory text-burgundy font-semibold"
                    : "text-charcoal hover:bg-ivory/70 hover:text-burgundy"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 lg:flex lg:items-center lg:gap-2">
          {account ? (
            <>
              {account.accountStatus !== "active" ? (
                <Link
                  href="/verify"
                  className="inline-flex whitespace-nowrap items-center gap-1.5 rounded-full bg-gold-dark px-3.5 py-2 text-xs font-semibold text-white hover:bg-burgundy"
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Verify OTP
                </Link>
              ) : (
                <Link
                  href="/onboarding"
                  aria-label={`${account.fullName} — Onboarding & Family Delegation`}
                  title="Onboarding & Family Delegation"
                  className="whitespace-nowrap rounded-full bg-ivory px-3.5 py-2 text-xs font-semibold text-burgundy hover:bg-ivory-deep"
                >
                  {account.fullName.split(" ")[0]}
                </Link>
              )}
              <button
                type="button"
                disabled={signingOut}
                onClick={handleSignOut}
                className="inline-flex whitespace-nowrap min-h-[40px] items-center gap-1.5 rounded-full border border-burgundy/35 bg-white px-3.5 py-2 text-xs font-medium text-burgundy hover:bg-ivory disabled:opacity-60"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                {signingOut ? "Signing Out..." : "Sign Out"}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium text-burgundy transition-colors hover:bg-ivory"
              >
                Sign In
              </Link>
              <ButtonLink
                href="/register"
                variant="primary"
                size="md"
                className="whitespace-nowrap !px-4 !py-2.5 !text-sm"
              >
                {SITE_CONFIG.primaryCtaLabel}
              </ButtonLink>
            </>
          )}
        </div>

        <button
          ref={menuButtonRef}
          type="button"
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation-drawer"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-gold/40 bg-white text-burgundy lg:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileOpen ? (
        <div
          id="mobile-navigation-drawer"
          className="border-t border-gold/25 bg-ivory-light px-5 pb-6 pt-4 shadow-md lg:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
            {activeNavItems.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href || pathname?.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={`flex min-h-[44px] items-center rounded-xl px-4 py-2.5 text-base font-medium ${
                    isActive
                      ? "bg-ivory text-burgundy font-semibold"
                      : "text-charcoal hover:bg-ivory/70"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 flex flex-col gap-2.5 border-t border-gold/25 pt-4">
            {account ? (
              <>
                {account.accountStatus !== "active" ? (
                  <Link
                    href="/verify"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-gold-dark px-4 py-2.5 text-sm font-semibold text-white hover:bg-burgundy"
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    Verify Email / Phone OTP
                  </Link>
                ) : null}
                <Link
                  href="/onboarding"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-ivory px-4 py-2.5 text-sm font-semibold text-burgundy"
                >
                  Onboarding &amp; Delegation
                </Link>
                <button
                  type="button"
                  disabled={signingOut}
                  onClick={handleSignOut}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-burgundy/40 bg-white px-4 py-2.5 text-sm font-medium text-burgundy disabled:opacity-60"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  {signingOut ? "Signing Out..." : "Sign Out"}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-burgundy px-5 py-2.5 text-sm font-medium text-white"
                >
                  {SITE_CONFIG.primaryCtaLabel}
                </Link>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-burgundy/35 bg-white px-5 py-2.5 text-sm font-medium text-burgundy"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
