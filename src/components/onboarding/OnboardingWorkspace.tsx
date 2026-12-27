"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  LogOut,
  Save,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Users,
  XCircle,
} from "lucide-react";
import { formatDateTimeIst } from "@/lib/format/date";
import { extractApiError, safeParseJson } from "@/lib/http/client-fetch";
import { useLookups } from "@/hooks/useLookups";
import { SearchableLookupSelect } from "@/components/lookups/LookupControls";
import type { SafeAccountSummary } from "@/services/auth/auth-service";
import type {
  ConsentRecord,
  DelegationPermissions,
  FamilyDelegationRecord,
  MaritalStatus,
  OnboardingDraftRecord,
  OnboardingMode,
  ProfileCreatedBy,
  ProfileDraftRecord,
} from "@/types/database";

interface OnboardingOverviewData {
  account: SafeAccountSummary;
  draft: OnboardingDraftRecord;
  profile: ProfileDraftRecord | null;
  delegationsAsOwner: FamilyDelegationRecord[];
  delegationsAsManager: FamilyDelegationRecord[];
  recentConsents: ConsentRecord[];
}

export function OnboardingWorkspace({
  initialData,
}: {
  initialData: OnboardingOverviewData;
}) {
  const router = useRouter();
  const [account] = useState(initialData.account);
  const [profile, setProfile] = useState(initialData.profile);
  const [onboardingMode, setOnboardingMode] = useState<OnboardingMode>(
    initialData.draft.onboardingMode
  );
  const [step, setStep] = useState<number>(initialData.draft.currentStep || 1);
  const [adultConfirmed, setAdultConfirmed] = useState(
    initialData.draft.adultEligibilityConfirmed
  );
  const [privacyAck, setPrivacyAck] = useState(
    initialData.draft.privacyDefaultsAcknowledged
  );
  const [payload, setPayload] = useState(initialData.draft.draftPayload);

  const [ownerDelegations, setOwnerDelegations] = useState<
    FamilyDelegationRecord[]
  >(initialData.delegationsAsOwner);
  const [managerDelegations, setManagerDelegations] = useState<
    FamilyDelegationRecord[]
  >(initialData.delegationsAsManager);
  const [consents, setConsents] = useState<ConsentRecord[]>(
    initialData.recentConsents
  );

  async function refreshOnboardingConsents() {
    try {
      const res = await fetch("/api/onboarding", { cache: "no-store" });
      if (res.ok) {
        const refreshed = await safeParseJson<{
          recentConsents?: ConsentRecord[];
        }>(res);
        if (refreshed?.recentConsents) {
          setConsents(refreshed.recentConsents);
        }
      }
    } catch {
      // Non-blocking refresh
    }
  }

  // Delegation form state
  const [counterpartyEmail, setCounterpartyEmail] = useState("");
  const [relationship, setRelationship] = useState<string>("father");
  const { getCategory, getDependentOptions } = useLookups([
    "marital_status",
    "profile_creator",
    "creator_relationship",
    "country",
    "state_province",
    "city_town",
    "seeking",
  ]);
  const maritalOptions = getCategory("marital_status");
  const creatorOptions = getCategory("profile_creator");
  const relationshipOptions = getCategory("creator_relationship");
  const countryOptions = getCategory("country");
  const stateOptions = getDependentOptions(
    "state_province",
    "country",
    payload.country || "India"
  );
  const cityOptions = getDependentOptions(
    "city_town",
    "state_province",
    payload.state
  );
  const seekingOptions = getCategory("seeking");
  const [perms, setPerms] = useState<DelegationPermissions>({
    canEditBasicProfile: true,
    canManagePreferences: true,
    canUploadPhotos: false,
    canSendInterests: false,
    canApproveContactSharing: false,
  });
  const [explicitContactDelegate, setExplicitContactDelegate] = useState(false);

  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isVerified =
    account.accountStatus === "active" &&
    (account.emailVerified || account.phoneVerified);

  async function handleSaveDraft(options?: {
    nextStep?: number;
    markComplete?: boolean;
    requestPublish?: boolean;
  }) {
    setSaving(true);
    setErrorMsg(null);
    setStatusMsg(null);

    const targetStep = options?.nextStep ?? step;
    try {
      const res = await fetch("/api/onboarding", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          onboardingMode,
          currentStep: targetStep,
          adultEligibilityConfirmed: adultConfirmed,
          privacyDefaultsAcknowledged: privacyAck,
          markComplete: options?.markComplete ?? false,
          requestPublish: options?.requestPublish ?? false,
          draftPayload: payload,
        }),
      });
      const data = await safeParseJson<{
        profile?: ProfileDraftRecord | null;
        publishBlockedReason?: string | null;
        error?: { message?: string };
      }>(res);
      if (!res.ok) {
        setErrorMsg(extractApiError(data, "Could not save onboarding draft."));
        return;
      }
      setStep(targetStep);
      if (data?.profile !== undefined) {
        setProfile(data.profile);
      }
      await refreshOnboardingConsents();
      setStatusMsg(
        options?.requestPublish
          ? "Onboarding submitted! Continue refining your profile, preferences, and private photos in the Profile Wizard."
          : "Progress saved securely. You can sign out and resume anytime."
      );
    } catch {
      setErrorMsg("Network error while saving progress.");
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateDelegation(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    setSaving(true);

    const initiatorMode =
      onboardingMode === "individual"
        ? "owner_invites_manager"
        : "manager_requests_owner";

    try {
      const res = await fetch("/api/onboarding/family-delegation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          initiatorMode,
          counterpartyEmail,
          relationship,
          permissions: perms,
          explicitContactConsentDelegation: explicitContactDelegate,
        }),
      });
      const data = await safeParseJson<{
        delegation?: FamilyDelegationRecord;
        error?: { message?: string };
      }>(res);
      if (!res.ok || !data?.delegation) {
        setErrorMsg(extractApiError(data, "Could not create delegation."));
        return;
      }

      if (initiatorMode === "owner_invites_manager") {
        setOwnerDelegations((prev) => [data.delegation!, ...prev]);
        setStatusMsg("Family manager invitation recorded with granular rights.");
      } else {
        setManagerDelegations((prev) => [data.delegation!, ...prev]);
        setStatusMsg(
          "Delegation request sent. No edit access is granted until the adult owner approves."
        );
      }
      setCounterpartyEmail("");
      setExplicitContactDelegate(false);
    } catch {
      setErrorMsg("Network error creating family delegation.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelegationAction(
    id: string,
    action: "approve" | "revoke" | "decline"
  ) {
    setErrorMsg(null);
    setStatusMsg(null);
    setSaving(true);
    try {
      const res = await fetch(`/api/onboarding/family-delegation/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await safeParseJson<{
        delegation?: FamilyDelegationRecord;
        error?: { message?: string };
      }>(res);
      if (!res.ok || !data?.delegation) {
        setErrorMsg(extractApiError(data, "Could not update delegation."));
        return;
      }
      const updated = data.delegation;
      setOwnerDelegations((prev) =>
        prev.map((d) => (d.id === updated.id ? updated : d))
      );
      setManagerDelegations((prev) =>
        prev.map((d) => (d.id === updated.id ? updated : d))
      );
      await refreshOnboardingConsents();
      setStatusMsg(
        action === "revoke"
          ? "Delegation revoked immediately. All delegated rights have been removed."
          : action === "approve"
            ? "Delegation approved with your selected permissions."
            : "Delegation declined."
      );
    } catch {
      setErrorMsg("Network error updating delegation.");
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    setSaving(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Proceed to redirect even if network fails
    } finally {
      window.dispatchEvent(new Event("saanjh:session-updated"));
      router.push("/login");
      router.refresh();
    }
  }

  return (
    <div className="space-y-8">
      {/* Account Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-gold/35 bg-white p-6 shadow-xs">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gold-dark">
            Signed in as {account.fullName} ({account.email})
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
            <span
              className={`rounded-full px-3 py-1 font-semibold ${
                isVerified
                  ? "bg-burgundy text-white"
                  : "border border-gold/50 bg-ivory text-burgundy"
              }`}
            >
              {isVerified
                ? "Account Active (OTP Verified)"
                : "Pending OTP Verification"}
            </span>
            <span className="rounded-full bg-ivory px-3 py-1 font-medium text-charcoal">
              Email: {account.emailVerified ? "Verified" : "Unverified"}
            </span>
            <span className="rounded-full bg-ivory px-3 py-1 font-medium text-charcoal">
              Phone: {account.phoneVerified ? "Verified" : "Unverified"}
            </span>
            {account.adapterMode === "development" ? (
              <span className="rounded-full border border-gold/50 bg-ivory-light px-3 py-1 font-medium text-gold-dark">
                [DEV ADAPTER]
              </span>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/profile"
            className="inline-flex min-h-[42px] items-center rounded-full bg-burgundy px-4 py-2 text-sm font-medium text-white hover:bg-burgundy-dark"
          >
            Open Profile Wizard
          </Link>
          {!isVerified ? (
            <Link
              href="/verify"
              className="inline-flex min-h-[42px] items-center rounded-full bg-gold-dark px-4 py-2 text-sm font-medium text-white hover:bg-burgundy"
            >
              Verify Email / Phone OTP
            </Link>
          ) : null}
          <button
            type="button"
            disabled={saving}
            onClick={handleLogout}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-burgundy/35 bg-white px-4 py-2 text-sm font-medium text-burgundy hover:bg-ivory disabled:opacity-60"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Stepper */}
      <nav aria-label="Onboarding steps" className="grid gap-2 sm:grid-cols-4">
        {[
          { num: 1, label: "1. Profile Basics" },
          { num: 2, label: "2. Privacy Defaults" },
          { num: 3, label: "3. Family Delegation" },
          { num: 4, label: "4. Review & Save" },
        ].map((item) => (
          <button
            key={item.num}
            type="button"
            onClick={() => setStep(item.num)}
            aria-current={step === item.num ? "step" : undefined}
            className={`min-h-[44px] rounded-2xl border px-4 py-2.5 text-sm font-medium transition-colors ${
              step === item.num
                ? "border-burgundy bg-burgundy text-white"
                : "border-gold/35 bg-white text-charcoal hover:bg-ivory"
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>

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

      {/* Step 1: Mode & Profile Basics */}
      {step === 1 ? (
        <section className="space-y-6 rounded-3xl border border-gold/35 bg-white p-6 shadow-xs sm:p-8">
          <h2 className="font-heading text-3xl font-semibold text-burgundy">
            Step 1: Choose Onboarding Mode &amp; Basics
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <button
              type="button"
              aria-pressed={onboardingMode === "individual"}
              onClick={() => setOnboardingMode("individual")}
              className={`flex items-start gap-3 rounded-2xl border p-4 text-left ${
                onboardingMode === "individual"
                  ? "border-burgundy bg-ivory"
                  : "border-gold/30 bg-ivory-light/50"
              }`}
            >
              <UserCheck className="mt-0.5 h-5 w-5 text-gold-dark" aria-hidden="true" />
              <span>
                <strong className="block text-sm font-semibold text-burgundy">
                  Individual Adult Profile
                </strong>
                <span className="text-xs text-charcoal-muted">
                  Build your own draft profile and optionally approve a family
                  manager.
                </span>
              </span>
            </button>

            <button
              type="button"
              aria-pressed={onboardingMode === "family_manager"}
              onClick={() => setOnboardingMode("family_manager")}
              className={`flex items-start gap-3 rounded-2xl border p-4 text-left ${
                onboardingMode === "family_manager"
                  ? "border-burgundy bg-ivory"
                  : "border-gold/30 bg-ivory-light/50"
              }`}
            >
              <Users className="mt-0.5 h-5 w-5 text-gold-dark" aria-hidden="true" />
              <span>
                <strong className="block text-sm font-semibold text-burgundy">
                  Family Manager Workspace
                </strong>
                <span className="text-xs text-charcoal-muted">
                  Connect to an adult family member&apos;s profile — requires their
                  explicit approval before editing.
                </span>
              </span>
            </button>
          </div>

          {onboardingMode === "individual" ? (
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="ob-display-name"
                  className="mb-1.5 block text-sm font-medium text-burgundy"
                >
                  Display Name (Shown on Limited Profile)
                </label>
                <input
                  id="ob-display-name"
                  type="text"
                  value={payload.displayName}
                  onChange={(e) =>
                    setPayload({ ...payload, displayName: e.target.value })
                  }
                  className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-3 text-base"
                />
              </div>

              <div>
                <label
                  htmlFor="ob-marital"
                  className="mb-1.5 block text-sm font-medium text-burgundy"
                >
                  Marital Status
                </label>
                <select
                  id="ob-marital"
                  value={payload.maritalStatus}
                  onChange={(e) =>
                    setPayload({
                      ...payload,
                      maritalStatus: e.target.value as MaritalStatus,
                    })
                  }
                  className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-3 text-base"
                >
                  {maritalOptions.length > 0 ? (
                    maritalOptions.map((opt) => (
                      <option key={opt.id} value={opt.lookupCode}>
                        {opt.displayValue}
                      </option>
                    ))
                  ) : (
                    <>
                      <option value="never_married">Never married</option>
                      <option value="divorced">Divorced</option>
                      <option value="widowed">Widowed</option>
                      <option value="separated">Separated</option>
                      <option value="awaiting_divorce">Awaiting divorce</option>
                      <option value="other">Other</option>
                      <option value="prefer_not_to_say">Prefer not to say</option>
                    </>
                  )}
                </select>
              </div>

              <SearchableLookupSelect
                id="ob-country"
                label="Country"
                options={countryOptions}
                value={payload.country}
                onChange={(nextCountry) =>
                  setPayload({
                    ...payload,
                    country: nextCountry || "India",
                    state: "",
                    city: "",
                  })
                }
                placeholder="Select country..."
                allowClear={false}
              />

              <SearchableLookupSelect
                id="ob-state"
                label="State / Province"
                options={stateOptions}
                value={payload.state}
                onChange={(nextState) =>
                  setPayload({ ...payload, state: nextState, city: "" })
                }
                placeholder="Select state / province..."
                allowManualOther={true}
                manualPlaceholder="Enter state or province"
              />

              <SearchableLookupSelect
                id="ob-city"
                label="City / Town"
                options={cityOptions}
                value={payload.city}
                onChange={(nextCity) => setPayload({ ...payload, city: nextCity })}
                placeholder="Select city / town..."
                allowManualOther={true}
                manualPlaceholder="Enter city or town"
              />

              <div>
                <label
                  htmlFor="ob-created-by"
                  className="mb-1.5 block text-sm font-medium text-burgundy"
                >
                  Profile Created By
                </label>
                <select
                  id="ob-created-by"
                  value={payload.profileCreatedBy}
                  onChange={(e) =>
                    setPayload({
                      ...payload,
                      profileCreatedBy: e.target.value as ProfileCreatedBy,
                    })
                  }
                  className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-3 text-base"
                >
                  {creatorOptions.length > 0 ? (
                    creatorOptions.map((opt) => (
                      <option key={opt.id} value={opt.lookupCode}>
                        {opt.displayValue}
                      </option>
                    ))
                  ) : (
                    <>
                      <option value="self">Self</option>
                      <option value="father">Father</option>
                      <option value="mother">Mother</option>
                      <option value="brother">Brother</option>
                      <option value="sister">Sister</option>
                      <option value="relative">Relative</option>
                    </>
                  )}
                </select>
              </div>

              <SearchableLookupSelect
                id="ob-seeking"
                label="Looking For"
                options={seekingOptions}
                value={payload.seeking}
                onChange={(nextSeeking) =>
                  setPayload({ ...payload, seeking: nextSeeking })
                }
                placeholder="Select who you are seeking..."
                allowManualOther={true}
                manualPlaceholder="e.g., Companionable life partner"
              />

              <div className="sm:col-span-2">
                <label
                  htmlFor="ob-summary"
                  className="mb-1.5 block text-sm font-medium text-burgundy"
                >
                  Short Introduction (Avoid phone numbers or emails here)
                </label>
                <textarea
                  id="ob-summary"
                  rows={3}
                  value={payload.profileSummary}
                  onChange={(e) =>
                    setPayload({ ...payload, profileSummary: e.target.value })
                  }
                  placeholder="Share a warm note about your outlook, values, and life stage."
                  className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-3 text-base"
                />
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-gold/30 bg-ivory p-5 text-sm text-charcoal">
              <p className="font-semibold text-burgundy">
                Family Manager Separate Login Active
              </p>
              <p className="mt-1.5 leading-relaxed text-charcoal-muted">
                As a family manager, you do not create a duplicate personal
                profile. Proceed to Step 2 to acknowledge privacy rules, then
                request or accept delegation in Step 3 so the adult profile
                owner can explicitly approve your granular permissions.
              </p>
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSaveDraft({ nextStep: 2 })}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-burgundy px-6 py-3 text-sm font-medium text-white hover:bg-burgundy-dark disabled:opacity-60"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              Save &amp; Continue to Privacy Defaults
            </button>
          </div>
        </section>
      ) : null}

      {/* Step 2: Privacy Defaults & Consent */}
      {step === 2 ? (
        <section className="space-y-6 rounded-3xl border border-gold/35 bg-white p-6 shadow-xs sm:p-8">
          <h2 className="font-heading text-3xl font-semibold text-burgundy">
            Step 2: Privacy Defaults &amp; Mutual Consent
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="rounded-2xl border border-gold/35 bg-ivory-light/70 p-4">
              <span className="flex items-center gap-2 text-sm font-semibold text-burgundy">
                <input
                  type="radio"
                  name="photoVisibility"
                  checked={payload.photoVisibilityDefault === "blurred"}
                  onChange={() =>
                    setPayload({ ...payload, photoVisibilityDefault: "blurred" })
                  }
                  className="accent-burgundy"
                />
                Blurred Teaser Photos by Default (Recommended)
              </span>
              <span className="mt-1.5 block text-xs text-charcoal-muted">
                Registered members see blurred previews; clear reveal follows
                your explicit consent.
              </span>
            </label>

            <label className="rounded-2xl border border-gold/35 bg-ivory-light/70 p-4">
              <span className="flex items-center gap-2 text-sm font-semibold text-burgundy">
                <input
                  type="radio"
                  name="photoVisibility"
                  checked={payload.photoVisibilityDefault === "hidden"}
                  onChange={() =>
                    setPayload({ ...payload, photoVisibilityDefault: "hidden" })
                  }
                  className="accent-burgundy"
                />
                Hidden Photos Until Approved
              </span>
              <span className="mt-1.5 block text-xs text-charcoal-muted">
                Keep photos hidden until you explicitly grant access to an
                individual member.
              </span>
            </label>
          </div>

          <div className="space-y-3 rounded-2xl border border-gold/30 bg-ivory p-5">
            <label className="flex items-start gap-3 text-sm text-charcoal">
              <input
                type="checkbox"
                checked={adultConfirmed}
                onChange={(e) => setAdultConfirmed(e.target.checked)}
                className="mt-1 h-4 w-4 accent-burgundy"
              />
              <span>
                I reconfirm adult eligibility (18+ years) and honest profile
                intent.
              </span>
            </label>

            <label className="flex items-start gap-3 text-sm text-charcoal">
              <input
                type="checkbox"
                checked={privacyAck}
                onChange={(e) => setPrivacyAck(e.target.checked)}
                className="mt-1 h-4 w-4 accent-burgundy"
              />
              <span>
                I understand that accepting an interest does NOT share my phone
                or email — contact details are shared only after a separate
                mutual field-by-field approval.
              </span>
            </label>

            <label className="flex items-start gap-3 text-sm text-charcoal">
              <input
                type="checkbox"
                checked={payload.wantAssistedInfo}
                onChange={(e) =>
                  setPayload({ ...payload, wantAssistedInfo: e.target.checked })
                }
                className="mt-1 h-4 w-4 accent-burgundy"
              />
              <span>
                (Optional) I would like information about SAANJH Elite Assisted
                Matchmaking.
              </span>
            </label>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="min-h-[46px] rounded-full border border-burgundy/35 px-5 py-2.5 text-sm font-medium text-burgundy hover:bg-ivory"
            >
              Back
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSaveDraft({ nextStep: 3 })}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-burgundy px-6 py-3 text-sm font-medium text-white hover:bg-burgundy-dark disabled:opacity-60"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              Save &amp; Continue to Family Delegation
            </button>
          </div>
        </section>
      ) : null}

      {/* Step 3: Family Delegation & Granular Rights */}
      {step === 3 ? (
        <section className="space-y-6 rounded-3xl border border-gold/35 bg-white p-6 shadow-xs sm:p-8">
          <h2 className="font-heading text-3xl font-semibold text-burgundy">
            Step 3: Family Manager Delegation (Optional)
          </h2>
          <p className="text-sm text-charcoal-muted sm:text-base">
            Family managers always use a separate account. Adult owners control
            granular permissions and can revoke access immediately. Contact
            sharing is off by default and requires separate explicit delegation.
          </p>

          <form
            onSubmit={handleCreateDelegation}
            className="space-y-4 rounded-2xl border border-gold/30 bg-ivory-light/70 p-5"
          >
            <h3 className="font-heading text-2xl font-semibold text-burgundy">
              {onboardingMode === "individual"
                ? "Invite a Family Manager"
                : "Request Delegation From Adult Profile Owner"}
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="del-email"
                  className="mb-1 block text-sm font-medium text-burgundy"
                >
                  {onboardingMode === "individual"
                    ? "Family Manager's Email Address"
                    : "Adult Profile Owner's Registered Email"}
                </label>
                <input
                  id="del-email"
                  type="email"
                  required
                  value={counterpartyEmail}
                  onChange={(e) => setCounterpartyEmail(e.target.value)}
                  placeholder="family@example.com"
                  className="w-full rounded-xl border border-gold/45 bg-white px-4 py-2.5 text-base"
                />
              </div>

              <div>
                <label
                  htmlFor="del-rel"
                  className="mb-1 block text-sm font-medium text-burgundy"
                >
                  Relationship
                </label>
                <select
                  id="del-rel"
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                  className="w-full rounded-xl border border-gold/45 bg-white px-4 py-2.5 text-base"
                >
                  {relationshipOptions.length > 0 ? (
                    relationshipOptions.map((opt) => (
                      <option key={opt.id} value={opt.lookupCode}>
                        {opt.displayValue}
                      </option>
                    ))
                  ) : (
                    <>
                      <option value="father">Father</option>
                      <option value="mother">Mother</option>
                      <option value="brother">Brother</option>
                      <option value="sister">Sister</option>
                      <option value="relative">Relative</option>
                    </>
                  )}
                </select>
              </div>
            </div>

            {onboardingMode === "individual" ? (
              <fieldset className="space-y-2.5 pt-2">
                <legend className="text-xs font-semibold uppercase tracking-wider text-gold-dark">
                  Granular Permissions
                </legend>
                <div className="grid gap-2 sm:grid-cols-2 text-sm">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={perms.canEditBasicProfile}
                      onChange={(e) =>
                        setPerms({ ...perms, canEditBasicProfile: e.target.checked })
                      }
                      className="accent-burgundy"
                    />
                    Edit basic profile details
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={perms.canManagePreferences}
                      onChange={(e) =>
                        setPerms({
                          ...perms,
                          canManagePreferences: e.target.checked,
                        })
                      }
                      className="accent-burgundy"
                    />
                    Manage partner preferences
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={perms.canUploadPhotos}
                      onChange={(e) =>
                        setPerms({ ...perms, canUploadPhotos: e.target.checked })
                      }
                      className="accent-burgundy"
                    />
                    Upload private photos
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={perms.canSendInterests}
                      onChange={(e) =>
                        setPerms({ ...perms, canSendInterests: e.target.checked })
                      }
                      className="accent-burgundy"
                    />
                    Send &amp; respond to interests
                  </label>
                </div>

                <div className="mt-3 rounded-xl border border-burgundy/25 bg-ivory p-3.5 text-xs text-charcoal">
                  <label className="flex items-start gap-2.5 font-medium text-burgundy">
                    <input
                      type="checkbox"
                      checked={perms.canApproveContactSharing}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setPerms({
                          ...perms,
                          canApproveContactSharing: checked,
                        });
                        if (!checked) setExplicitContactDelegate(false);
                      }}
                      className="mt-0.5 accent-burgundy"
                    />
                    <span>
                      Separately delegate authority to approve contact-sharing
                      requests (off by default)
                    </span>
                  </label>

                  {perms.canApproveContactSharing ? (
                    <label className="mt-2.5 flex items-start gap-2.5 text-charcoal">
                      <input
                        type="checkbox"
                        checked={explicitContactDelegate}
                        onChange={(e) =>
                          setExplicitContactDelegate(e.target.checked)
                        }
                        className="mt-0.5 accent-burgundy"
                      />
                      <span>
                        I explicitly confirm this family manager may approve
                        sharing my contact fields on my behalf until I revoke
                        this permission.
                      </span>
                    </label>
                  ) : null}
                </div>
              </fieldset>
            ) : null}

            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[44px] items-center rounded-full bg-burgundy px-5 py-2.5 text-sm font-medium text-white hover:bg-burgundy-dark disabled:opacity-60"
            >
              {onboardingMode === "individual"
                ? "Send Family Manager Invitation"
                : "Request Adult Owner Approval"}
            </button>
          </form>

          {/* Existing Delegations */}
          <div className="space-y-4">
            {ownerDelegations.length > 0 ? (
              <div>
                <h3 className="font-heading text-2xl font-semibold text-burgundy">
                  Family Managers on Your Profile
                </h3>
                <div className="mt-3 space-y-3">
                  {ownerDelegations.map((del) => (
                    <div
                      key={del.id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold/30 bg-ivory-light/60 p-4"
                    >
                      <div>
                        <p className="font-semibold text-burgundy">
                          {del.managerEmail} ({del.relationship})
                        </p>
                        <p className="text-xs text-charcoal-muted">
                          Status: <strong>{del.status}</strong> · Contact
                          sharing authority:{" "}
                          <strong>
                            {del.permissions.canApproveContactSharing
                              ? "Explicitly Delegated"
                              : "Not Delegated"}
                          </strong>
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {del.status === "pending_owner_approval" ? (
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() =>
                              handleDelegationAction(del.id, "approve")
                            }
                            className="inline-flex items-center gap-1.5 rounded-full bg-burgundy px-4 py-2 text-xs font-medium text-white hover:bg-burgundy-dark disabled:opacity-60"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Approve
                          </button>
                        ) : null}
                        {del.status !== "revoked" && del.status !== "declined" ? (
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() =>
                              handleDelegationAction(del.id, "revoke")
                            }
                            className="inline-flex items-center gap-1.5 rounded-full border border-burgundy/40 bg-white px-4 py-2 text-xs font-medium text-burgundy hover:bg-ivory disabled:opacity-60"
                          >
                            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            Revoke Immediately
                          </button>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {managerDelegations.length > 0 ? (
              <div>
                <h3 className="font-heading text-2xl font-semibold text-burgundy">
                  Profiles You Help Manage
                </h3>
                <div className="mt-3 space-y-3">
                  {managerDelegations.map((del) => (
                    <div
                      key={del.id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold/30 bg-ivory-light/60 p-4"
                    >
                      <div>
                        <p className="font-semibold text-burgundy">
                          {del.ownerDisplayName} ({del.ownerEmail}) —{" "}
                          {del.relationship}
                        </p>
                        <p className="text-xs text-charcoal-muted">
                          Status: <strong>{del.status}</strong> · Edit Basic:{" "}
                          {del.permissions.canEditBasicProfile ? "Yes" : "No"} ·
                          Contact Sharing:{" "}
                          {del.permissions.canApproveContactSharing
                            ? "Separately Delegated"
                            : "Blocked"}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {del.status === "active" ? (
                          <Link
                            href={`/profile?profileId=${encodeURIComponent(del.profileId)}`}
                            className="rounded-full bg-burgundy px-4 py-2 text-xs font-medium text-white hover:bg-burgundy-dark"
                          >
                            Open Managed Profile
                          </Link>
                        ) : null}
                        {del.status !== "revoked" && del.status !== "declined" ? (
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => handleDelegationAction(del.id, "revoke")}
                            className="rounded-full border border-burgundy/35 bg-white px-4 py-2 text-xs font-medium text-burgundy hover:bg-ivory disabled:opacity-60"
                          >
                            Step Down / Revoke
                          </button>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="min-h-[46px] rounded-full border border-burgundy/35 px-5 py-2.5 text-sm font-medium text-burgundy hover:bg-ivory"
            >
              Back
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSaveDraft({ nextStep: 4 })}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-burgundy px-6 py-3 text-sm font-medium text-white hover:bg-burgundy-dark disabled:opacity-60"
            >
              Continue to Review
            </button>
          </div>
        </section>
      ) : null}

      {/* Step 4: Review, Publish Gate & Consent Ledger */}
      {step === 4 ? (
        <section className="space-y-6 rounded-3xl border border-gold/35 bg-white p-6 shadow-xs sm:p-8">
          <h2 className="font-heading text-3xl font-semibold text-burgundy">
            Step 4: Review &amp; Onboarding Readiness
          </h2>

          {!isVerified ? (
            <div className="flex items-start gap-3 rounded-2xl border border-burgundy/35 bg-ivory p-5 text-sm text-charcoal">
              <ShieldAlert
                className="mt-0.5 h-5 w-5 shrink-0 text-burgundy"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold text-burgundy">
                  Publishing Blocked Until OTP Verification Is Complete
                </p>
                <p className="mt-1 text-charcoal-muted">
                  Your draft is safely saved, but unverified accounts cannot
                  publish profiles. Complete email or mobile OTP verification
                  first.
                </p>
                <Link
                  href="/verify"
                  className="mt-3 inline-flex rounded-full bg-burgundy px-4 py-2 text-xs font-medium text-white hover:bg-burgundy-dark"
                >
                  Go to OTP Verification
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3 rounded-2xl border border-gold/45 bg-ivory-light p-5 text-sm text-charcoal">
              <ShieldCheck
                className="mt-0.5 h-5 w-5 shrink-0 text-burgundy"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold text-burgundy">
                  Channel Verified — Ready to Complete Onboarding
                </p>
                <p className="mt-1 text-charcoal-muted">
                  Current profile state:{" "}
                  <strong>{profile?.profileStatus ?? "family_manager"}</strong>.
                  You can refine your full searchable profile, private vault,
                  partner preferences, and private photos anytime in the Profile
                  Wizard.
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setStep(3)}
              className="min-h-[46px] rounded-full border border-burgundy/35 px-5 py-2.5 text-sm font-medium text-burgundy hover:bg-ivory"
            >
              Back
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSaveDraft({ markComplete: true })}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-burgundy bg-ivory px-5 py-2.5 text-sm font-medium text-burgundy hover:bg-ivory-deep"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              Save Draft Only
            </button>
            {onboardingMode === "individual" ? (
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  handleSaveDraft({ markComplete: true, requestPublish: true })
                }
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-burgundy px-6 py-3 text-sm font-medium text-white hover:bg-burgundy-dark disabled:opacity-60"
              >
                Submit Verified Onboarding
              </button>
            ) : null}
          </div>

          {/* Consent Ledger */}
          <div className="border-t border-gold/25 pt-6">
            <h3 className="font-heading text-2xl font-semibold text-burgundy">
              Your Recorded Consent History
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-charcoal-muted sm:text-sm">
              {consents.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-ivory-light px-4 py-2.5"
                >
                  <span>
                    <strong className="text-burgundy">{item.purpose}</strong> (v
                    {item.consentVersion}) — {item.decision}
                  </span>
                  <span>{formatDateTimeIst(item.occurredAt)}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </div>
  );
}
