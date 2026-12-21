"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { extractApiError, safeParseJson } from "@/lib/http/client-fetch";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  ImagePlus,
  Lock,
  PauseCircle,
  PlayCircle,
  Save,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  User,
} from "lucide-react";
import { formatDateIst } from "@/lib/format/date";
import type {
  AccountDeletionRequestRecord,
  DelegationPermissions,
  MaritalStatus,
  PhotoVisibility,
  ProfileCreatedBy,
  ProfileDraftRecord,
  ProfilePreferencesRecord,
  ProfilePrivateRecord,
} from "@/types/database";
import type {
  LimitedDiscoverableProfile,
  SignedPhotoSummary,
} from "@/services/profiles/profile-service";

export interface ProfileBundleProps {
  accessRole: "owner" | "family_manager";
  delegatedPermissions: DelegationPermissions | null;
  accountVerified: boolean;
  profile: ProfileDraftRecord;
  privateDetails: ProfilePrivateRecord | null;
  preferences: ProfilePreferencesRecord;
  photos: SignedPhotoSummary[];
  limitedPreview: LimitedDiscoverableProfile;
  deletionRequest: AccountDeletionRequestRecord | null;
}

type WizardTab = "basics" | "private" | "preferences" | "photos" | "preview";

function parseCsvList(value: string): string[] {
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

const MARITAL_OPTIONS: { value: MaritalStatus; label: string }[] = [
  { value: "never_married", label: "Never Married" },
  { value: "divorced", label: "Divorced" },
  { value: "widowed", label: "Widowed" },
  { value: "separated", label: "Separated" },
  { value: "prefer_not_to_say", label: "Prefer not to say" },
];

export function ProfileWizard({
  initialBundle,
}: {
  initialBundle: ProfileBundleProps;
}) {
  const [bundle, setBundle] = useState<ProfileBundleProps>(initialBundle);
  const [activeTab, setActiveTab] = useState<WizardTab>("basics");
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const lastBundleRefreshMsRef = useRef<number>(0);
  const photoRetryRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (lastBundleRefreshMsRef.current === 0) {
      lastBundleRefreshMsRef.current = Date.now();
    }
  }, []);

  // Tab 1: Searchable Basics
  const [basics, setBasics] = useState({
    displayName: initialBundle.profile.displayName,
    profileCreatedBy: initialBundle.profile.profileCreatedBy,
    gender: initialBundle.profile.gender ?? "",
    seeking: initialBundle.profile.seeking,
    maritalStatus: initialBundle.profile.maritalStatus,
    city: initialBundle.profile.city,
    state: initialBundle.profile.state,
    country: initialBundle.profile.country || "India",
    motherTongue: initialBundle.profile.motherTongue ?? "",
    religion: initialBundle.profile.religion ?? "",
    community: initialBundle.profile.community ?? "",
    subCommunity: initialBundle.profile.subCommunity ?? "",
    educationLevel: initialBundle.profile.educationLevel ?? "",
    professionCategory: initialBundle.profile.professionCategory ?? "",
    heightCm:
      initialBundle.profile.heightCm !== undefined &&
      initialBundle.profile.heightCm !== null
        ? String(initialBundle.profile.heightCm)
        : "",
    profileSummary: initialBundle.profile.profileSummary,
  });

  // Tab 2: Private Vault (Owner-only)
  const [priv, setPriv] = useState({
    legalName: initialBundle.privateDetails?.legalName ?? "",
    contactEmail: initialBundle.privateDetails?.contactEmail ?? "",
    contactPhone: initialBundle.privateDetails?.contactPhone ?? "",
    exactAddress: initialBundle.privateDetails?.exactAddress ?? "",
    incomePrivate: initialBundle.privateDetails?.incomePrivate ?? "",
    fatherOccupation:
      initialBundle.privateDetails?.familyDetailsPrivate.fatherOccupation ?? "",
    motherOccupation:
      initialBundle.privateDetails?.familyDetailsPrivate.motherOccupation ?? "",
    siblingsSummary:
      initialBundle.privateDetails?.familyDetailsPrivate.siblingsSummary ?? "",
    familyValuesNote:
      initialBundle.privateDetails?.familyDetailsPrivate.familyValuesNote ?? "",
  });

  // Tab 3: Partner Preferences
  const [prefs, setPrefs] = useState({
    ageMin: initialBundle.preferences.ageMin
      ? String(initialBundle.preferences.ageMin)
      : "21",
    ageMax: initialBundle.preferences.ageMax
      ? String(initialBundle.preferences.ageMax)
      : "45",
    heightMinCm: initialBundle.preferences.heightMinCm
      ? String(initialBundle.preferences.heightMinCm)
      : "",
    heightMaxCm: initialBundle.preferences.heightMaxCm
      ? String(initialBundle.preferences.heightMaxCm)
      : "",
    preferredCountries: initialBundle.preferences.preferredCountries.join(", "),
    preferredStates: initialBundle.preferences.preferredStates.join(", "),
    preferredCities: initialBundle.preferences.preferredCities.join(", "),
    maritalStatuses: initialBundle.preferences.maritalStatuses,
    educationPreferences:
      initialBundle.preferences.educationPreferences.join(", "),
    professionPreferences:
      initialBundle.preferences.professionPreferences.join(", "),
    religionPreferences:
      initialBundle.preferences.religionPreferences.join(", "),
    communityPreferences:
      initialBundle.preferences.communityPreferences.join(", "),
    relocationOpen: initialBundle.preferences.relocationOpen,
    childrenPreference: initialBundle.preferences.childrenPreference,
    otherPreferences: initialBundle.preferences.otherPreferences,
  });

  // Tab 4: Photos
  const [uploadVisibility, setUploadVisibility] =
    useState<PhotoVisibility>("blurred");

  // Tab 5: Account Deletion
  const [deleteReason, setDeleteReason] = useState("");
  const [confirmDeletion, setConfirmDeletion] = useState(false);

  const isOwner = bundle.accessRole === "owner";
  const canEditBasics =
    isOwner || Boolean(bundle.delegatedPermissions?.canEditBasicProfile);
  const canManagePrefs =
    isOwner || Boolean(bundle.delegatedPermissions?.canManagePreferences);
  const canUploadPhotos =
    isOwner || Boolean(bundle.delegatedPermissions?.canUploadPhotos);

  const querySuffix =
    bundle.accessRole === "family_manager"
      ? `?profileId=${encodeURIComponent(bundle.profile.id)}`
      : "";

  async function refreshBundle() {
    try {
      const res = await fetch(`/api/profiles/me${querySuffix}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const next = await safeParseJson<ProfileBundleProps>(res);
        if (next) {
          setBundle(next);
          lastBundleRefreshMsRef.current = new Date().getTime();
          photoRetryRef.current.clear();
        }
      }
    } catch {
      // Keep current rendered bundle on transient refresh failure
    }
  }

  function handleSelectTab(nextTab: WizardTab) {
    setActiveTab(nextTab);
    // QA-20: Refresh 60-second signed photo URLs when entering photo-bearing tabs after >45s
    if (
      (nextTab === "photos" || nextTab === "preview") &&
      lastBundleRefreshMsRef.current > 0 &&
      new Date().getTime() - lastBundleRefreshMsRef.current > 45_000
    ) {
      void refreshBundle();
    }
  }

  async function handleSaveBasics(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/profiles/me${querySuffix}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...basics,
          heightCm: basics.heightCm.trim() ? Number(basics.heightCm) : null,
        }),
      });
      const payload = await safeParseJson<{ error?: { message?: string } }>(res);
      if (!res.ok) {
        setErrorMsg(extractApiError(payload, "Could not save profile basics."));
        return;
      }
      await refreshBundle();
      setStatusMsg("Searchable profile basics saved.");
    } catch {
      setErrorMsg("Network error while saving profile basics.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSavePrivate(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/profiles/me/private${querySuffix}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          legalName: priv.legalName,
          contactEmail: priv.contactEmail,
          contactPhone: priv.contactPhone,
          exactAddress: priv.exactAddress,
          incomePrivate: priv.incomePrivate,
          familyDetailsPrivate: {
            fatherOccupation: priv.fatherOccupation,
            motherOccupation: priv.motherOccupation,
            siblingsSummary: priv.siblingsSummary,
            familyValuesNote: priv.familyValuesNote,
          },
        }),
      });
      const payload = await safeParseJson<{ error?: { message?: string } }>(res);
      if (!res.ok) {
        setErrorMsg(extractApiError(payload, "Could not save private vault."));
        return;
      }
      await refreshBundle();
      setStatusMsg(
        "Private vault updated. These fields remain hidden from discovery."
      );
    } catch {
      setErrorMsg("Network error while saving private vault.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSavePreferences(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/profiles/me/preferences${querySuffix}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ageMin: prefs.ageMin.trim() ? Number(prefs.ageMin) : null,
          ageMax: prefs.ageMax.trim() ? Number(prefs.ageMax) : null,
          heightMinCm: prefs.heightMinCm.trim()
            ? Number(prefs.heightMinCm)
            : null,
          heightMaxCm: prefs.heightMaxCm.trim()
            ? Number(prefs.heightMaxCm)
            : null,
          preferredCountries: parseCsvList(prefs.preferredCountries),
          preferredStates: parseCsvList(prefs.preferredStates),
          preferredCities: parseCsvList(prefs.preferredCities),
          maritalStatuses: prefs.maritalStatuses,
          educationPreferences: parseCsvList(prefs.educationPreferences),
          professionPreferences: parseCsvList(prefs.professionPreferences),
          religionPreferences: parseCsvList(prefs.religionPreferences),
          communityPreferences: parseCsvList(prefs.communityPreferences),
          relocationOpen: prefs.relocationOpen,
          childrenPreference: prefs.childrenPreference,
          otherPreferences: prefs.otherPreferences,
        }),
      });
      const payload = await safeParseJson<{ error?: { message?: string } }>(res);
      if (!res.ok) {
        setErrorMsg(extractApiError(payload, "Could not save preferences."));
        return;
      }
      await refreshBundle();
      setStatusMsg("Partner preferences saved.");
    } catch {
      setErrorMsg("Network error while saving preferences.");
    } finally {
      setBusy(false);
    }
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("visibility", uploadVisibility);
      if (bundle.accessRole === "family_manager") {
        formData.append("profileId", bundle.profile.id);
      }
      const res = await fetch("/api/profiles/photos", {
        method: "POST",
        body: formData,
      });
      const payload = await safeParseJson<{ error?: { message?: string } }>(res);
      if (!res.ok) {
        setErrorMsg(extractApiError(payload, "Photo upload failed."));
        return;
      }
      await refreshBundle();
      setStatusMsg(
        "Photo stored in private storage with EXIF removed and blurred teaser preview generated."
      );
    } catch {
      setErrorMsg("Network error uploading photo.");
    } finally {
      e.target.value = "";
      setBusy(false);
    }
  }

  async function handlePhotoVisibilityChange(
    photoId: string,
    visibility: PhotoVisibility
  ) {
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/profiles/photos/${photoId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visibility }),
      });
      if (!res.ok) {
        const payload = await safeParseJson<{ error?: { message?: string } }>(res);
        setErrorMsg(extractApiError(payload, "Could not update photo visibility."));
        return;
      }
      await refreshBundle();
      setStatusMsg("Photo privacy setting updated.");
    } catch {
      setErrorMsg("Network error while updating photo visibility.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDeletePhoto(photoId: string) {
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/profiles/photos/${photoId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const payload = await safeParseJson<{ error?: { message?: string } }>(res);
        setErrorMsg(extractApiError(payload, "Could not remove photo."));
        return;
      }
      await refreshBundle();
      setStatusMsg("Photo removed from private storage.");
    } catch {
      setErrorMsg("Network error while removing photo.");
    } finally {
      setBusy(false);
    }
  }

  async function handleLifecycle(
    action: "publish" | "pause" | "hide" | "resume"
  ) {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/profiles/me/lifecycle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const payload = await safeParseJson<{ error?: { message?: string } }>(res);
      if (!res.ok) {
        setErrorMsg(extractApiError(payload, "Lifecycle action failed."));
        return;
      }
      await refreshBundle();
      setStatusMsg(`Profile status updated (${action}).`);
    } catch {
      setErrorMsg("Network error updating profile visibility.");
    } finally {
      setBusy(false);
    }
  }

  async function handleRequestDeletion(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/profiles/me/deletion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reason: deleteReason,
          confirmDeletion,
        }),
      });
      const payload = await safeParseJson<{ error?: { message?: string } }>(res);
      if (!res.ok) {
        setErrorMsg(extractApiError(payload, "Could not schedule deletion."));
        return;
      }
      await refreshBundle();
      setStatusMsg(
        "Deletion scheduled under our 30-day retention rule. Your profile is hidden immediately and family delegations have been revoked."
      );
    } catch {
      setErrorMsg("Network error requesting deletion.");
    } finally {
      setBusy(false);
    }
  }

  const completion = bundle.profile.profileCompletion ?? 0;

  return (
    <div className="space-y-8">
      {/* Status & Completion Header */}
      <div className="rounded-3xl border border-gold/35 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-dark">
              Profile Code: {bundle.profile.profileCode ?? "SNJ-DRAFT"} · Role:{" "}
              {isOwner ? "Adult Profile Owner" : "Delegated Family Manager"}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full bg-burgundy px-3 py-1 font-semibold text-white">
                Status: {bundle.profile.profileStatus}
              </span>
              <span className="rounded-full bg-ivory px-3 py-1 font-medium text-burgundy">
                Discoverable: {bundle.profile.discoverable ? "Yes" : "No (Hidden)"}
              </span>
              <span className="rounded-full bg-ivory px-3 py-1 font-medium text-charcoal">
                Completion: {completion}%
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/discover"
              className="inline-flex min-h-[42px] items-center rounded-full bg-burgundy px-4 py-2 text-sm font-medium text-white hover:bg-burgundy-dark"
            >
              Discover Matches
            </Link>
            <Link
              href="/interests"
              className="inline-flex min-h-[42px] items-center rounded-full border border-gold/50 bg-ivory px-4 py-2 text-sm font-medium text-burgundy hover:bg-ivory-deep"
            >
              Interests
            </Link>
            {!bundle.accountVerified ? (
              <Link
                href="/verify"
                className="inline-flex min-h-[42px] items-center rounded-full bg-gold-dark px-4 py-2 text-sm font-medium text-white hover:bg-burgundy"
              >
                Verify OTP to Publish
              </Link>
            ) : null}
            <Link
              href="/onboarding"
              className="inline-flex min-h-[42px] items-center rounded-full border border-burgundy/35 bg-white px-4 py-2 text-sm font-medium text-burgundy hover:bg-ivory"
            >
              Delegation &amp; Onboarding
            </Link>
          </div>
        </div>

        <div
          role="progressbar"
          aria-label="Profile completion progress"
          aria-valuenow={completion}
          aria-valuemin={0}
          aria-valuemax={100}
          className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-ivory"
        >
          <div
            className="h-full rounded-full bg-burgundy transition-all duration-300"
            style={{ width: `${completion}%` }}
          />
        </div>
      </div>

      {/* Wizard Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Profile wizard sections"
        className="grid gap-2 sm:grid-cols-5"
      >
        {(
          [
            { id: "basics", label: "1. Searchable Profile", icon: User },
            { id: "private", label: "2. Private Vault", icon: Lock },
            {
              id: "preferences",
              label: "3. Partner Preferences",
              icon: SlidersHorizontal,
            },
            { id: "photos", label: "4. Private Photos", icon: ImagePlus },
            { id: "preview", label: "5. Preview & Controls", icon: Eye },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`profile-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={active}
              tabIndex={active ? 0 : -1}
              onClick={() => handleSelectTab(tab.id)}
              className={`flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "border-burgundy bg-burgundy text-white"
                  : "border-gold/35 bg-white text-charcoal hover:bg-ivory"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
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

      {/* TAB 1: SEARCHABLE BASICS */}
      {activeTab === "basics" ? (
        <form
          onSubmit={handleSaveBasics}
          className="space-y-6 rounded-3xl border border-gold/35 bg-white p-6 shadow-xs sm:p-8"
        >
          <div>
            <h2 className="font-heading text-3xl font-semibold text-burgundy">
              Limited Searchable Profile
            </h2>
            <p className="mt-1 text-sm text-charcoal-muted">
              Only these approved fields appear to registered members once you
              publish. Never type your phone number, email, or home address
              here.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="p-displayName"
                className="mb-1.5 block text-sm font-medium text-burgundy"
              >
                Display Name
              </label>
              <input
                id="p-displayName"
                type="text"
                disabled={!canEditBasics}
                value={basics.displayName}
                onChange={(e) =>
                  setBasics({ ...basics, displayName: e.target.value })
                }
                className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-2.5 text-base disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="p-marital"
                className="mb-1.5 block text-sm font-medium text-burgundy"
              >
                Marital Status
              </label>
              <select
                id="p-marital"
                disabled={!canEditBasics}
                value={basics.maritalStatus}
                onChange={(e) =>
                  setBasics({
                    ...basics,
                    maritalStatus: e.target.value as MaritalStatus,
                  })
                }
                className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-2.5 text-base disabled:opacity-60"
              >
                {MARITAL_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="p-gender"
                className="mb-1.5 block text-sm font-medium text-burgundy"
              >
                Gender
              </label>
              <input
                id="p-gender"
                type="text"
                disabled={!canEditBasics}
                value={basics.gender}
                onChange={(e) => setBasics({ ...basics, gender: e.target.value })}
                placeholder="e.g., Woman / Man"
                className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-2.5 text-base disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="p-seeking"
                className="mb-1.5 block text-sm font-medium text-burgundy"
              >
                Seeking
              </label>
              <input
                id="p-seeking"
                type="text"
                disabled={!canEditBasics}
                value={basics.seeking}
                onChange={(e) =>
                  setBasics({ ...basics, seeking: e.target.value })
                }
                placeholder="e.g., Groom / Bride"
                className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-2.5 text-base disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="p-city"
                className="mb-1.5 block text-sm font-medium text-burgundy"
              >
                City
              </label>
              <input
                id="p-city"
                type="text"
                disabled={!canEditBasics}
                value={basics.city}
                onChange={(e) => setBasics({ ...basics, city: e.target.value })}
                placeholder="e.g., Pune"
                className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-2.5 text-base disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="p-state"
                className="mb-1.5 block text-sm font-medium text-burgundy"
              >
                State
              </label>
              <input
                id="p-state"
                type="text"
                disabled={!canEditBasics}
                value={basics.state}
                onChange={(e) => setBasics({ ...basics, state: e.target.value })}
                placeholder="e.g., Maharashtra"
                className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-2.5 text-base disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="p-education"
                className="mb-1.5 block text-sm font-medium text-burgundy"
              >
                Education Level
              </label>
              <input
                id="p-education"
                type="text"
                disabled={!canEditBasics}
                value={basics.educationLevel}
                onChange={(e) =>
                  setBasics({ ...basics, educationLevel: e.target.value })
                }
                placeholder="e.g., Postgraduate / Engineering"
                className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-2.5 text-base disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="p-profession"
                className="mb-1.5 block text-sm font-medium text-burgundy"
              >
                Profession Category
              </label>
              <input
                id="p-profession"
                type="text"
                disabled={!canEditBasics}
                value={basics.professionCategory}
                onChange={(e) =>
                  setBasics({ ...basics, professionCategory: e.target.value })
                }
                placeholder="e.g., Healthcare / Architecture / IT"
                className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-2.5 text-base disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="p-tongue"
                className="mb-1.5 block text-sm font-medium text-burgundy"
              >
                Mother Tongue
              </label>
              <input
                id="p-tongue"
                type="text"
                disabled={!canEditBasics}
                value={basics.motherTongue}
                onChange={(e) =>
                  setBasics({ ...basics, motherTongue: e.target.value })
                }
                placeholder="e.g., Marathi"
                className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-2.5 text-base disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="p-community"
                className="mb-1.5 block text-sm font-medium text-burgundy"
              >
                Religion / Community (Optional)
              </label>
              <input
                id="p-community"
                type="text"
                disabled={!canEditBasics}
                value={basics.community}
                onChange={(e) =>
                  setBasics({ ...basics, community: e.target.value })
                }
                className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-2.5 text-base disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="p-height"
                className="mb-1.5 block text-sm font-medium text-burgundy"
              >
                Height (cm)
              </label>
              <input
                id="p-height"
                type="number"
                min={100}
                max={250}
                disabled={!canEditBasics}
                value={basics.heightCm}
                onChange={(e) =>
                  setBasics({ ...basics, heightCm: e.target.value })
                }
                placeholder="e.g., 168"
                className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-2.5 text-base disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="p-createdby"
                className="mb-1.5 block text-sm font-medium text-burgundy"
              >
                Profile Managed By
              </label>
              <select
                id="p-createdby"
                disabled={!canEditBasics}
                value={basics.profileCreatedBy}
                onChange={(e) =>
                  setBasics({
                    ...basics,
                    profileCreatedBy: e.target.value as ProfileCreatedBy,
                  })
                }
                className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-2.5 text-base disabled:opacity-60"
              >
                <option value="self">Self</option>
                <option value="father">Father</option>
                <option value="mother">Mother</option>
                <option value="brother">Brother</option>
                <option value="sister">Sister</option>
                <option value="relative">Relative</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="p-summary"
                className="mb-1.5 block text-sm font-medium text-burgundy"
              >
                About Yourself (Minimum 20 characters required to publish)
              </label>
              <textarea
                id="p-summary"
                rows={4}
                disabled={!canEditBasics}
                value={basics.profileSummary}
                onChange={(e) =>
                  setBasics({ ...basics, profileSummary: e.target.value })
                }
                placeholder="Share your values, lifestyle, and what a peaceful companionship means to you."
                className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-3 text-base disabled:opacity-60"
              />
            </div>
          </div>

          {canEditBasics ? (
            <button
              type="submit"
              disabled={busy}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-burgundy px-6 py-3 text-sm font-medium text-white hover:bg-burgundy-dark disabled:opacity-60"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              Save Searchable Profile
            </button>
          ) : null}
        </form>
      ) : null}

      {/* TAB 2: PRIVATE VAULT */}
      {activeTab === "private" ? (
        <div className="rounded-3xl border border-gold/35 bg-white p-6 shadow-xs sm:p-8">
          <h2 className="mb-4 font-heading text-3xl font-semibold text-burgundy">
            Private Contact &amp; Family Vault
          </h2>
          <div className="flex items-start gap-3 rounded-2xl border border-burgundy/25 bg-ivory p-4 text-sm text-charcoal">
            <Lock
              className="mt-0.5 h-5 w-5 shrink-0 text-burgundy"
              aria-hidden="true"
            />
            <p>
              <strong>Strictly Separated Private Vault:</strong> Stored in{" "}
              <code>profile_private</code> and never returned in discovery
              queries. Contact details release only field-by-field after mutual
              approval. SAANJH does not collect Aadhaar by default.
            </p>
          </div>

          {!isOwner ? (
            <p className="mt-6 rounded-2xl border border-gold/35 bg-ivory-light p-5 text-sm text-burgundy">
              Only the adult profile owner can view or edit private contact and
              personal vault details.
            </p>
          ) : (
            <form onSubmit={handleSavePrivate} className="mt-6 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="priv-legalName"
                    className="mb-1.5 block text-sm font-medium text-burgundy"
                  >
                    Legal Full Name (Private)
                  </label>
                  <input
                    id="priv-legalName"
                    type="text"
                    value={priv.legalName}
                    onChange={(e) =>
                      setPriv({ ...priv, legalName: e.target.value })
                    }
                    className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-2.5 text-base"
                  />
                </div>

                <div>
                  <label
                    htmlFor="priv-income"
                    className="mb-1.5 block text-sm font-medium text-burgundy"
                  >
                    Annual Income Range (Private — Optional)
                  </label>
                  <input
                    id="priv-income"
                    type="text"
                    value={priv.incomePrivate}
                    onChange={(e) =>
                      setPriv({ ...priv, incomePrivate: e.target.value })
                    }
                    placeholder="e.g., Prefer to discuss directly"
                    className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-2.5 text-base"
                  />
                </div>

                <div>
                  <label
                    htmlFor="priv-email"
                    className="mb-1.5 block text-sm font-medium text-burgundy"
                  >
                    Private Contact Email
                  </label>
                  <input
                    id="priv-email"
                    type="email"
                    value={priv.contactEmail}
                    onChange={(e) =>
                      setPriv({ ...priv, contactEmail: e.target.value })
                    }
                    className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-2.5 text-base"
                  />
                </div>

                <div>
                  <label
                    htmlFor="priv-phone"
                    className="mb-1.5 block text-sm font-medium text-burgundy"
                  >
                    Private Contact Phone
                  </label>
                  <input
                    id="priv-phone"
                    type="tel"
                    value={priv.contactPhone}
                    onChange={(e) =>
                      setPriv({ ...priv, contactPhone: e.target.value })
                    }
                    className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-2.5 text-base"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="priv-address"
                    className="mb-1.5 block text-sm font-medium text-burgundy"
                  >
                    Residential Locality / Address (Private)
                  </label>
                  <input
                    id="priv-address"
                    type="text"
                    value={priv.exactAddress}
                    onChange={(e) =>
                      setPriv({ ...priv, exactAddress: e.target.value })
                    }
                    className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-2.5 text-base"
                  />
                </div>

                <div>
                  <label
                    htmlFor="priv-father"
                    className="mb-1.5 block text-sm font-medium text-burgundy"
                  >
                    Father&apos;s Background (Private)
                  </label>
                  <input
                    id="priv-father"
                    type="text"
                    value={priv.fatherOccupation}
                    onChange={(e) =>
                      setPriv({ ...priv, fatherOccupation: e.target.value })
                    }
                    className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-2.5 text-base"
                  />
                </div>

                <div>
                  <label
                    htmlFor="priv-mother"
                    className="mb-1.5 block text-sm font-medium text-burgundy"
                  >
                    Mother&apos;s Background (Private)
                  </label>
                  <input
                    id="priv-mother"
                    type="text"
                    value={priv.motherOccupation}
                    onChange={(e) =>
                      setPriv({ ...priv, motherOccupation: e.target.value })
                    }
                    className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-2.5 text-base"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-burgundy px-6 py-3 text-sm font-medium text-white hover:bg-burgundy-dark disabled:opacity-60"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                Save Private Vault
              </button>
            </form>
          )}
        </div>
      ) : null}

      {/* TAB 3: PARTNER PREFERENCES */}
      {activeTab === "preferences" ? (
        <form
          onSubmit={handleSavePreferences}
          className="space-y-6 rounded-3xl border border-gold/35 bg-white p-6 shadow-xs sm:p-8"
        >
          <h2 className="font-heading text-3xl font-semibold text-burgundy">
            Partner Preferences
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="pref-ageMin"
                className="mb-1.5 block text-sm font-medium text-burgundy"
              >
                Minimum Age (18+)
              </label>
              <input
                id="pref-ageMin"
                type="number"
                min={18}
                max={95}
                disabled={!canManagePrefs}
                value={prefs.ageMin}
                onChange={(e) => setPrefs({ ...prefs, ageMin: e.target.value })}
                className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-2.5 text-base"
              />
            </div>

            <div>
              <label
                htmlFor="pref-ageMax"
                className="mb-1.5 block text-sm font-medium text-burgundy"
              >
                Maximum Age
              </label>
              <input
                id="pref-ageMax"
                type="number"
                min={18}
                max={95}
                disabled={!canManagePrefs}
                value={prefs.ageMax}
                onChange={(e) => setPrefs({ ...prefs, ageMax: e.target.value })}
                className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-2.5 text-base"
              />
            </div>

            <div>
              <label
                htmlFor="pref-cities"
                className="mb-1.5 block text-sm font-medium text-burgundy"
              >
                Preferred Cities (comma-separated)
              </label>
              <input
                id="pref-cities"
                type="text"
                disabled={!canManagePrefs}
                value={prefs.preferredCities}
                onChange={(e) =>
                  setPrefs({ ...prefs, preferredCities: e.target.value })
                }
                placeholder="e.g., Pune, Mumbai, Bengaluru"
                className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-2.5 text-base"
              />
            </div>

            <div>
              <label
                htmlFor="pref-states"
                className="mb-1.5 block text-sm font-medium text-burgundy"
              >
                Preferred States (comma-separated)
              </label>
              <input
                id="pref-states"
                type="text"
                disabled={!canManagePrefs}
                value={prefs.preferredStates}
                onChange={(e) =>
                  setPrefs({ ...prefs, preferredStates: e.target.value })
                }
                placeholder="e.g., Maharashtra, Karnataka"
                className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-2.5 text-base"
              />
            </div>

            <div className="sm:col-span-2">
              <span className="mb-2 block text-sm font-medium text-burgundy">
                Open to Marital Statuses
              </span>
              <div className="flex flex-wrap gap-2">
                {MARITAL_OPTIONS.map((opt) => {
                  const selected = prefs.maritalStatuses.includes(opt.value);
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={selected}
                      disabled={!canManagePrefs}
                      onClick={() => {
                        const next = selected
                          ? prefs.maritalStatuses.filter((m) => m !== opt.value)
                          : [...prefs.maritalStatuses, opt.value];
                        setPrefs({ ...prefs, maritalStatuses: next });
                      }}
                      className={`rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                        selected
                          ? "bg-burgundy text-white"
                          : "border border-gold/40 bg-ivory-light text-charcoal"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="flex items-center gap-2.5 text-sm text-charcoal">
                <input
                  type="checkbox"
                  disabled={!canManagePrefs}
                  checked={prefs.relocationOpen}
                  onChange={(e) =>
                    setPrefs({ ...prefs, relocationOpen: e.target.checked })
                  }
                  className="h-4 w-4 accent-burgundy"
                />
                Open to relocating for the right partner
              </label>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="pref-other"
                className="mb-1.5 block text-sm font-medium text-burgundy"
              >
                Other Values or Preferences
              </label>
              <textarea
                id="pref-other"
                rows={3}
                disabled={!canManagePrefs}
                value={prefs.otherPreferences}
                onChange={(e) =>
                  setPrefs({ ...prefs, otherPreferences: e.target.value })
                }
                className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-2.5 text-base"
              />
            </div>
          </div>

          {canManagePrefs ? (
            <button
              type="submit"
              disabled={busy}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-burgundy px-6 py-3 text-sm font-medium text-white hover:bg-burgundy-dark disabled:opacity-60"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              Save Partner Preferences
            </button>
          ) : null}
        </form>
      ) : null}

      {/* TAB 4: PRIVATE PHOTOS */}
      {activeTab === "photos" ? (
        <section className="space-y-6 rounded-3xl border border-gold/35 bg-white p-6 shadow-xs sm:p-8">
          <div>
            <h2 className="font-heading text-3xl font-semibold text-burgundy">
              Private Photo Storage
            </h2>
            <p className="mt-1 text-sm text-charcoal-muted">
              Uploaded photos are stripped of EXIF/GPS metadata, saved in
              private storage (never <code>public/</code>), blurred
              server-side by default, and delivered only via 60-second signed
              URLs. Local private storage is active now; external cloud object
              storage integration is pending for production.
            </p>
          </div>

          {canUploadPhotos ? (
            <div className="flex flex-wrap items-end gap-4 rounded-2xl border border-gold/35 bg-ivory-light/70 p-5">
              <div>
                <label
                  htmlFor="photo-vis-default"
                  className="mb-1 block text-xs font-semibold uppercase tracking-wider text-gold-dark"
                >
                  Default Visibility for Upload
                </label>
                <select
                  id="photo-vis-default"
                  value={uploadVisibility}
                  onChange={(e) =>
                    setUploadVisibility(e.target.value as PhotoVisibility)
                  }
                  className="rounded-xl border border-gold/45 bg-white px-4 py-2.5 text-sm"
                >
                  <option value="blurred">Blurred Teaser (Default)</option>
                  <option value="after_mutual_interest">
                    Clear Only After Mutual Interest
                  </option>
                  <option value="by_owner_approval">
                    Clear Only By Explicit Owner Approval
                  </option>
                  <option value="hidden">Completely Hidden</option>
                </select>
              </div>

              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-burgundy px-5 py-2.5 text-sm font-medium text-white hover:bg-burgundy-dark">
                <ImagePlus className="h-4 w-4" aria-hidden="true" />
                Upload Photo (JPEG / PNG / WebP, max 5 MB)
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoUpload}
                  disabled={busy}
                  className="sr-only"
                />
              </label>
            </div>
          ) : null}

          {bundle.photos.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-gold/45 bg-ivory-light/40 p-8 text-center text-sm text-charcoal-muted">
              No private photos uploaded yet.
            </p>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {bundle.photos.map((photo) => (
                <article
                  key={photo.id}
                  className="rounded-2xl border border-gold/30 bg-ivory-light/60 p-4"
                >
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="mb-1 text-xs font-semibold text-burgundy">
                        Member Teaser (Blurred)
                      </p>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.blurredUrl}
                        alt="Server-generated blurred preview"
                        onError={() => {
                          if (!photoRetryRef.current.has(`blur-${photo.id}`)) {
                            photoRetryRef.current.add(`blur-${photo.id}`);
                            void refreshBundle();
                          }
                        }}
                        className="aspect-[3/4] w-full rounded-xl border border-gold/30 object-cover"
                      />
                    </div>
                    <div>
                      <p className="mb-1 text-xs font-semibold text-burgundy">
                        Owner Private View
                      </p>
                      {photo.originalUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={photo.originalUrl}
                          alt="Private original preview visible only to authorized owner"
                          onError={() => {
                            if (!photoRetryRef.current.has(`orig-${photo.id}`)) {
                              photoRetryRef.current.add(`orig-${photo.id}`);
                              void refreshBundle();
                            }
                          }}
                          className="aspect-[3/4] w-full rounded-xl border border-gold/30 object-cover"
                        />
                      ) : (
                        <div className="flex aspect-[3/4] items-center justify-center rounded-xl border border-gold/30 bg-ivory text-xs text-charcoal-muted">
                          Restricted
                        </div>
                      )}
                    </div>
                  </div>

                  {canUploadPhotos ? (
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                      <select
                        aria-label="Photo visibility setting"
                        disabled={busy}
                        value={photo.visibility}
                        onChange={(e) =>
                          handlePhotoVisibilityChange(
                            photo.id,
                            e.target.value as PhotoVisibility
                          )
                        }
                        className="rounded-lg border border-gold/45 bg-white px-3 py-1.5 text-xs disabled:opacity-60"
                      >
                        <option value="blurred">Blurred Teaser</option>
                        <option value="after_mutual_interest">
                          After Mutual Interest
                        </option>
                        <option value="by_owner_approval">
                          By Owner Approval
                        </option>
                        <option value="hidden">Hidden</option>
                      </select>

                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleDeletePhoto(photo.id)}
                        className="inline-flex items-center gap-1 rounded-full border border-burgundy/35 bg-white px-3 py-1.5 text-xs font-medium text-burgundy hover:bg-ivory disabled:opacity-60"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Remove
                      </button>
                    </div>
                  ) : (
                    <p className="mt-3 text-xs text-charcoal-muted">
                      Visibility: <strong>{photo.visibility.replace(/_/g, " ")}</strong>
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      ) : null}

      {/* TAB 5: LIMITED PREVIEW, LIFECYCLE & ACCOUNT DELETION */}
      {activeTab === "preview" ? (
        <div className="grid gap-8 lg:grid-cols-12">
          <section className="space-y-5 rounded-3xl border border-gold/35 bg-white p-6 shadow-xs sm:p-8 lg:col-span-6">
            <div className="flex items-center gap-2 text-burgundy">
              <Eye className="h-5 w-5 text-gold-dark" aria-hidden="true" />
              <h2 className="font-heading text-3xl font-semibold">
                Exact Limited Member Preview
              </h2>
            </div>
            <p className="text-sm text-charcoal-muted">
              This is the exact limited card another registered member sees when
              your profile is published. Notice: calculated age only, blurred
              teaser photo, and zero phone/email/address fields.
            </p>

            <article className="rounded-2xl border border-gold/35 bg-ivory-light p-5">
              <div className="flex items-start gap-4">
                {bundle.limitedPreview.primaryPhotoBlurredUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={bundle.limitedPreview.primaryPhotoBlurredUrl}
                    alt="Blurred teaser preview"
                    className="h-24 w-20 shrink-0 rounded-xl border border-gold/30 object-cover"
                  />
                ) : (
                  <div className="flex h-24 w-20 shrink-0 items-center justify-center rounded-xl border border-gold/30 bg-ivory text-burgundy">
                    <EyeOff className="h-5 w-5" aria-hidden="true" />
                  </div>
                )}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gold-dark">
                    {bundle.limitedPreview.profileCode}
                  </p>
                  <h3 className="font-heading text-2xl font-semibold text-burgundy">
                    {bundle.limitedPreview.displayName},{" "}
                    {bundle.limitedPreview.ageYears} yrs
                  </h3>
                  <p className="text-sm text-charcoal-muted">
                    {bundle.limitedPreview.city || "City not set"},{" "}
                    {bundle.limitedPreview.state || "State not set"} ·{" "}
                    {bundle.limitedPreview.maritalStatus.replace(/_/g, " ")}
                  </p>
                  <p className="mt-1 text-xs text-gold-dark">
                    {bundle.limitedPreview.photoPrivacyLabel}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm text-charcoal leading-relaxed">
                {bundle.limitedPreview.profileSummary ||
                  "Add a short introduction in Tab 1 to preview it here."}
              </p>

              <div className="mt-4 flex items-center gap-2 rounded-xl bg-white px-3.5 py-2 text-xs text-burgundy">
                <ShieldCheck className="h-4 w-4 text-gold-dark" aria-hidden="true" />
                Contact details hidden — separate mutual approval required.
              </div>
            </article>
          </section>

          <section className="space-y-6 lg:col-span-6">
            {/* Lifecycle Controls */}
            <div className="rounded-3xl border border-gold/35 bg-white p-6 shadow-xs sm:p-7">
              <h2 className="font-heading text-2xl font-semibold text-burgundy">
                Publish, Pause or Hide Profile
              </h2>
              {!isOwner ? (
                <p className="mt-2 text-sm text-charcoal-muted">
                  Only the adult profile owner can change visibility or delete
                  the account.
                </p>
              ) : (
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleLifecycle("publish")}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-burgundy px-5 py-2.5 text-sm font-medium text-white hover:bg-burgundy-dark disabled:opacity-60"
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Publish Profile
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleLifecycle("pause")}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-burgundy/35 bg-ivory-light px-4 py-2.5 text-sm font-medium text-burgundy hover:bg-ivory"
                  >
                    <PauseCircle className="h-4 w-4" aria-hidden="true" />
                    Pause
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleLifecycle("hide")}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-burgundy/35 bg-white px-4 py-2.5 text-sm font-medium text-burgundy hover:bg-ivory"
                  >
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                    Hide Completely
                  </button>
                  {bundle.profile.profileStatus === "paused" ||
                  bundle.profile.profileStatus === "hidden" ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleLifecycle("resume")}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gold-dark px-4 py-2.5 text-sm font-medium text-white hover:bg-burgundy"
                    >
                      <PlayCircle className="h-4 w-4" aria-hidden="true" />
                      Resume
                    </button>
                  ) : null}
                </div>
              )}
            </div>

            {/* Account Deletion Request */}
            {isOwner ? (
              <div className="rounded-3xl border border-burgundy/25 bg-ivory p-6">
                <div className="flex items-center gap-2 text-burgundy">
                  <ShieldAlert className="h-5 w-5" aria-hidden="true" />
                  <h2 className="font-heading text-2xl font-semibold">
                    Account Deletion &amp; Retention Workflow
                  </h2>
                </div>

                {bundle.deletionRequest ? (
                  <p className="mt-3 text-sm text-charcoal">
                    Deletion request status:{" "}
                    <strong>{bundle.deletionRequest.status}</strong> (scheduled
                    purge:{" "}
                    {formatDateIst(bundle.deletionRequest.scheduledFor)}
                    ). Your profile is hidden immediately.
                  </p>
                ) : (
                  <form onSubmit={handleRequestDeletion} className="mt-3 space-y-3">
                    <p className="text-xs text-charcoal-muted leading-relaxed">
                      Requesting deletion hides your profile immediately,
                      revokes all family delegations, and schedules permanent
                      purge after a 30-day approved retention window.
                    </p>
                    <label htmlFor="account-delete-reason" className="sr-only">
                      Reason for requesting account deletion
                    </label>
                    <input
                      id="account-delete-reason"
                      type="text"
                      required
                      value={deleteReason}
                      onChange={(e) => setDeleteReason(e.target.value)}
                      placeholder="Short reason (e.g., Found a match / Taking a break)"
                      className="w-full rounded-xl border border-gold/45 bg-white px-4 py-2.5 text-sm"
                    />
                    <label className="flex items-start gap-2 text-xs text-charcoal">
                      <input
                        type="checkbox"
                        checked={confirmDeletion}
                        onChange={(e) => setConfirmDeletion(e.target.checked)}
                        className="mt-0.5 accent-burgundy"
                      />
                      <span>
                        I confirm I want to hide my profile immediately and
                        schedule account deletion.
                      </span>
                    </label>
                    <button
                      type="submit"
                      disabled={busy || !confirmDeletion}
                      className="inline-flex min-h-[42px] items-center rounded-full border border-burgundy bg-white px-5 py-2 text-xs font-semibold text-burgundy hover:bg-burgundy hover:text-white disabled:opacity-50"
                    >
                      Schedule Account Deletion
                    </button>
                  </form>
                )}
              </div>
            ) : null}
          </section>
        </div>
      ) : null}
    </div>
  );
}
