"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { extractApiError, safeParseJson } from "@/lib/http/client-fetch";
import { useLookups } from "@/hooks/useLookups";
import {
  Ban,
  Bookmark,
  BookmarkCheck,
  EyeOff,
  Flag,
  HeartHandshake,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type {
  DiscoveryResultItem,
  RecommendationItem,
} from "@/services/discovery/discovery-service";

interface DiscoveryWorkspaceProps {
  initialResults: DiscoveryResultItem[];
  initialPagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
  initialRecommendations: RecommendationItem[];
  initialShortlist: DiscoveryResultItem[];
}

export function DiscoveryWorkspace({
  initialResults,
  initialPagination,
  initialRecommendations,
  initialShortlist,
}: DiscoveryWorkspaceProps) {
  const [tab, setTab] = useState<"search" | "recommendations" | "shortlist">(
    "search"
  );
  const [results, setResults] = useState(initialResults);
  const [pagination, setPagination] = useState(initialPagination);
  const [recommendations, setRecommendations] = useState(
    initialRecommendations
  );
  const [shortlist, setShortlist] = useState(initialShortlist);

  // Filters (all map to existing searchable columns on public.profiles)
  const [ageMin, setAgeMin] = useState("");
  const [ageMax, setAgeMax] = useState("");
  const [country, setCountry] = useState("");
  const [stateFilter, setStateFilter] = useState("");
  const [city, setCity] = useState("");
  const [maritalStatus, setMaritalStatus] = useState("");
  const [religion, setReligion] = useState("");
  const [community, setCommunity] = useState("");
  const [motherTongue, setMotherTongue] = useState("");
  const [educationLevel, setEducationLevel] = useState("");
  const [professionCategory, setProfessionCategory] = useState("");
  const [query, setQuery] = useState("");

  const { getCategory, getDependentOptions } = useLookups([
    "country",
    "state_province",
    "city_town",
    "marital_status",
    "religion",
    "community_denomination",
    "mother_tongue",
    "education_level",
    "occupation",
    "report_category",
  ]);
  const countryOptions = getCategory("country");
  const stateOptions = getDependentOptions("state_province", "country", country);
  const cityOptions = getDependentOptions("city_town", "state_province", stateFilter);
  const maritalOptions = getCategory("marital_status");
  const religionOptions = getCategory("religion");
  const communityOptions = getDependentOptions(
    "community_denomination",
    "religion",
    religion
  );
  const motherTongueOptions = getCategory("mother_tongue");
  const educationOptions = getCategory("education_level");
  const professionOptions = getCategory("occupation");
  const reportCategoryOptions = getCategory("report_category");

  // Inline report panel
  const [reportingProfileId, setReportingProfileId] = useState<string | null>(
    null
  );
  const [reportCategory, setReportCategory] = useState("harassment_or_abuse");
  const [reportDesc, setReportDesc] = useState("");

  const [busy, setBusy] = useState(false);
  const [confirmBlockId, setConfirmBlockId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const lastPhotoRefreshMsRef = useRef<number>(0);
  const photoRetryRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (lastPhotoRefreshMsRef.current === 0) {
      lastPhotoRefreshMsRef.current = Date.now();
    }
  }, []);

  async function runSearch(targetPage: number = 1) {
    setBusy(true);
    setErrorMsg(null);
    try {
      const params = new URLSearchParams();
      if (ageMin.trim()) params.set("ageMin", ageMin.trim());
      if (ageMax.trim()) params.set("ageMax", ageMax.trim());
      if (country.trim()) params.set("country", country.trim());
      if (stateFilter.trim()) params.set("state", stateFilter.trim());
      if (city.trim()) params.set("city", city.trim());
      if (maritalStatus) params.set("maritalStatus", maritalStatus);
      if (religion.trim()) params.set("religion", religion.trim());
      if (community.trim()) params.set("community", community.trim());
      if (motherTongue.trim()) params.set("motherTongue", motherTongue.trim());
      if (educationLevel.trim())
        params.set("educationLevel", educationLevel.trim());
      if (professionCategory.trim())
        params.set("professionCategory", professionCategory.trim());
      if (query.trim()) params.set("query", query.trim());
      params.set("page", String(targetPage));

      const res = await fetch(`/api/discovery?${params.toString()}`, {
        cache: "no-store",
      });
      const data = await safeParseJson<{
        items?: DiscoveryResultItem[];
        pagination?: DiscoveryWorkspaceProps["initialPagination"];
        error?: { message?: string };
      }>(res);
      if (!res.ok) {
        setErrorMsg(extractApiError(data, "Could not load discovery results."));
        return;
      }
      setResults(data?.items ?? []);
      if (data?.pagination) setPagination(data.pagination);
    } catch {
      setErrorMsg("Network error while searching profiles.");
    } finally {
      setBusy(false);
    }
  }

  async function refreshAllLists() {
    try {
      await runSearch(pagination.page);
      const [recRes, slRes] = await Promise.all([
        fetch("/api/discovery/recommendations", { cache: "no-store" }),
        fetch("/api/shortlists", { cache: "no-store" }),
      ]);
      if (recRes.ok) {
        const recData = await safeParseJson<{
          recommendations?: RecommendationItem[];
        }>(recRes);
        setRecommendations(recData?.recommendations ?? []);
      }
      if (slRes.ok) {
        const slData = await safeParseJson<{ items?: DiscoveryResultItem[] }>(slRes);
        setShortlist(slData?.items ?? []);
      }
      lastPhotoRefreshMsRef.current = new Date().getTime();
      photoRetryRef.current.clear();
    } catch {
      setErrorMsg("Network error while refreshing discovery lists.");
    }
  }

  function handleTabChange(nextTab: "search" | "recommendations" | "shortlist") {
    setTab(nextTab);
    // QA-20: Refresh 60-second signed photo URLs when switching tabs after >45s
    if (
      lastPhotoRefreshMsRef.current > 0 &&
      new Date().getTime() - lastPhotoRefreshMsRef.current > 45_000
    ) {
      void refreshAllLists();
    }
  }

  async function handleToggleShortlist(targetProfileId: string) {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/shortlists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetProfileId }),
      });
      const data = await safeParseJson<{
        shortlisted?: boolean;
        error?: { message?: string };
      }>(res);
      if (!res.ok) {
        setErrorMsg(extractApiError(data, "Could not update shortlist."));
        return;
      }
      await refreshAllLists();
      setStatusMsg(
        data?.shortlisted ? "Added to your shortlist." : "Removed from shortlist."
      );
    } catch {
      setErrorMsg("Network error while updating shortlist. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSendInterest(recipientProfileId: string) {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/interests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientProfileId,
          message:
            "Hello, I liked your profile and would be glad to connect respectfully on SAANJH.",
        }),
      });
      const data = await safeParseJson<{ error?: { message?: string } }>(res);
      if (!res.ok) {
        setErrorMsg(extractApiError(data, "Could not send interest."));
        return;
      }
      await refreshAllLists();
      setStatusMsg(
        "Interest sent! Contact details remain strictly private unless both sides later approve a separate contact-sharing request."
      );
    } catch {
      setErrorMsg("Network error while sending interest. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleBlock(targetProfileId: string) {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/safety/blocks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetProfileId,
          reasonCategory: "not_interested",
        }),
      });
      const data = await safeParseJson<{ error?: { message?: string } }>(res);
      if (!res.ok) {
        setErrorMsg(extractApiError(data, "Could not block profile."));
        return;
      }
      setConfirmBlockId(null);
      await refreshAllLists();
      setStatusMsg(
        "Profile blocked. Neither side can view or interact with each other."
      );
    } catch {
      setErrorMsg("Network error while blocking profile. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmitReport(e: React.FormEvent) {
    e.preventDefault();
    if (!reportingProfileId) return;
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/safety/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportedProfileId: reportingProfileId,
          category: reportCategory,
          description: reportDesc,
        }),
      });
      const data = await safeParseJson<{ error?: { message?: string } }>(res);
      if (!res.ok) {
        setErrorMsg(extractApiError(data, "Could not submit report."));
        return;
      }
      setReportingProfileId(null);
      setReportDesc("");
      setStatusMsg(
        "Safety report submitted to our moderation queue. You may also block this profile for immediate separation."
      );
    } catch {
      setErrorMsg("Network error while submitting report. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function renderProfileCard(
    item: DiscoveryResultItem,
    extra?: { score?: number; matchReasons?: string[] }
  ) {
    const p = item.profile;
    const rel = item.interestRelation;

    return (
      <article
        key={p.id}
        className="flex flex-col rounded-3xl border border-gold/35 bg-white p-6 shadow-xs"
      >
        <div className="flex items-start gap-4">
          {p.primaryPhotoBlurredUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={p.primaryPhotoBlurredUrl}
              alt={`${p.displayName} blurred teaser preview`}
              onError={() => {
                if (!photoRetryRef.current.has(p.id)) {
                  photoRetryRef.current.add(p.id);
                  void refreshAllLists();
                }
              }}
              className="h-24 w-20 shrink-0 rounded-2xl border border-gold/30 object-cover"
            />
          ) : (
            <div className="flex h-24 w-20 shrink-0 items-center justify-center rounded-2xl border border-gold/30 bg-ivory text-burgundy">
              <EyeOff className="h-5 w-5" aria-hidden="true" />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-gold-dark">
                {p.profileCode}
              </span>
              {extra?.score !== undefined ? (
                <span className="rounded-full bg-ivory px-2.5 py-0.5 text-xs font-semibold text-burgundy">
                  {extra.score}% Alignment
                </span>
              ) : null}
            </div>
            <h3 className="mt-1 font-heading text-2xl font-semibold text-burgundy">
              {p.displayName}, {p.ageYears} yrs
            </h3>
            <p className="text-sm text-charcoal-muted">
              {p.city}, {p.state} · {p.maritalStatus.replace(/_/g, " ")}
            </p>
            {p.educationLevel || p.professionCategory ? (
              <p className="mt-0.5 text-xs text-charcoal-muted">
                {[p.educationLevel, p.professionCategory]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            ) : null}
          </div>
        </div>

        <p className="mt-4 flex-1 text-sm text-charcoal leading-relaxed">
          {p.profileSummary || "Verified SAANJH member."}
        </p>

        {extra?.matchReasons && extra.matchReasons.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {extra.matchReasons.map((reason) => (
              <li
                key={reason}
                className="rounded-full bg-ivory-light px-3 py-1 text-xs text-burgundy"
              >
                {reason}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-4 flex items-center gap-1.5 rounded-xl bg-ivory-light px-3 py-2 text-xs text-charcoal-muted">
          <ShieldCheck className="h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
          <span>Phone &amp; email private until mutual contact approval.</span>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-gold/25 pt-4">
          {rel ? (
            <Link
              href="/interests"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-ivory px-4 py-2 text-xs font-semibold text-burgundy"
            >
              <HeartHandshake className="h-3.5 w-3.5" aria-hidden="true" />
              Interest {rel.status} ({rel.direction})
            </Link>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={() => handleSendInterest(p.id)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-burgundy px-4 py-2 text-xs font-medium text-white hover:bg-burgundy-dark disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              Send Interest
            </button>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={() => handleToggleShortlist(p.id)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-gold/45 bg-white px-3.5 py-2 text-xs font-medium text-burgundy hover:bg-ivory"
          >
            {item.isShortlisted ? (
              <>
                <BookmarkCheck className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
                Shortlisted
              </>
            ) : (
              <>
                <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                Shortlist
              </>
            )}
          </button>

          {confirmBlockId === p.id ? (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-burgundy/40 bg-ivory px-2.5 py-1">
              <span className="text-xs font-medium text-burgundy">
                Block {p.displayName}?
              </span>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleBlock(p.id)}
                className="rounded-full bg-burgundy px-2.5 py-1 text-xs font-semibold text-white hover:bg-burgundy-dark disabled:opacity-60"
              >
                Confirm
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => setConfirmBlockId(null)}
                className="rounded-full bg-white px-2.5 py-1 text-xs font-medium text-charcoal hover:bg-ivory-light"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirmBlockId(p.id)}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-full border border-burgundy/25 bg-white px-3 py-2 text-xs text-charcoal-muted hover:text-burgundy"
              title="Block this profile"
            >
              <Ban className="h-3.5 w-3.5" aria-hidden="true" />
              Block
            </button>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={() => setReportingProfileId(p.id)}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-full border border-burgundy/25 bg-white px-3 py-2 text-xs text-charcoal-muted hover:text-burgundy"
            title="Report concern"
          >
            <Flag className="h-3.5 w-3.5" aria-hidden="true" />
            Report
          </button>
        </div>
      </article>
    );
  }

  return (
    <div className="space-y-8">
      {/* Top Quick Nav & Tabs */}
      <h2 className="sr-only">Member Discovery Views</h2>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Discovery sections"
          className="flex flex-wrap gap-2"
        >
          <button
            id="discover-tab-search"
            type="button"
            role="tab"
            aria-selected={tab === "search"}
            aria-controls="discover-tabpanel"
            tabIndex={tab === "search" ? 0 : -1}
            onClick={() => handleTabChange("search")}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2 text-sm font-medium ${
              tab === "search"
                ? "bg-burgundy text-white"
                : "border border-gold/40 bg-white text-charcoal hover:bg-ivory"
            }`}
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            Search Profiles ({pagination.total})
          </button>

          <button
            id="discover-tab-recommendations"
            type="button"
            role="tab"
            aria-selected={tab === "recommendations"}
            aria-controls="discover-tabpanel"
            tabIndex={tab === "recommendations" ? 0 : -1}
            onClick={() => handleTabChange("recommendations")}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2 text-sm font-medium ${
              tab === "recommendations"
                ? "bg-burgundy text-white"
                : "border border-gold/40 bg-white text-charcoal hover:bg-ivory"
            }`}
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Recommended ({recommendations.length})
          </button>

          <button
            id="discover-tab-shortlist"
            type="button"
            role="tab"
            aria-selected={tab === "shortlist"}
            aria-controls="discover-tabpanel"
            tabIndex={tab === "shortlist" ? 0 : -1}
            onClick={() => handleTabChange("shortlist")}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2 text-sm font-medium ${
              tab === "shortlist"
                ? "bg-burgundy text-white"
                : "border border-gold/40 bg-white text-charcoal hover:bg-ivory"
            }`}
          >
            <Bookmark className="h-4 w-4" aria-hidden="true" />
            Shortlist ({shortlist.length})
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/interests"
            className="inline-flex min-h-[42px] items-center rounded-full bg-gold-dark px-4 py-2 text-sm font-medium text-white hover:bg-burgundy"
          >
            Interests &amp; Notifications
          </Link>
          <Link
            href="/profile"
            className="inline-flex min-h-[42px] items-center rounded-full border border-burgundy/35 bg-white px-4 py-2 text-sm font-medium text-burgundy hover:bg-ivory"
          >
            My Profile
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

      {/* Inline Safety Report Panel */}
      {reportingProfileId ? (
        <form
          onSubmit={handleSubmitReport}
          className="space-y-4 rounded-3xl border border-burgundy/35 bg-ivory p-6"
        >
          <h2 className="font-heading text-2xl font-semibold text-burgundy">
            Submit Confidential Safety Report
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="rep-category"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-gold-dark"
              >
                Concern Category
              </label>
              <select
                id="rep-category"
                value={reportCategory}
                onChange={(e) => setReportCategory(e.target.value)}
                className="w-full rounded-xl border border-gold/45 bg-white px-4 py-2.5 text-sm"
              >
                {reportCategoryOptions.length > 0 ? (
                  reportCategoryOptions.map((opt) => (
                    <option key={opt.id} value={opt.lookupCode}>
                      {opt.displayValue}
                    </option>
                  ))
                ) : (
                  <>
                    <option value="harassment_or_abuse">Harassment or Abuse</option>
                    <option value="fake_or_impersonation">
                      Suspected Fake / Impersonation
                    </option>
                    <option value="financial_solicitation">
                      Financial Solicitation / Fraud
                    </option>
                    <option value="privacy_violation">Privacy Violation</option>
                    <option value="inappropriate_content">
                      Inappropriate Content
                    </option>
                    <option value="underage_concern">Underage Concern</option>
                    <option value="other">Other</option>
                  </>
                )}
              </select>
            </div>
            <div>
              <label
                htmlFor="rep-desc"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-gold-dark"
              >
                Details (Min 10 characters)
              </label>
              <input
                id="rep-desc"
                type="text"
                required
                value={reportDesc}
                onChange={(e) => setReportDesc(e.target.value)}
                placeholder="Describe what happened..."
                className="w-full rounded-xl border border-gold/45 bg-white px-4 py-2.5 text-sm"
              />
            </div>
          </div>
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={busy}
              className="rounded-full bg-burgundy px-5 py-2 text-sm font-medium text-white hover:bg-burgundy-dark"
            >
              Submit Report
            </button>
            <button
              type="button"
              onClick={() => setReportingProfileId(null)}
              className="rounded-full border border-burgundy/35 bg-white px-4 py-2 text-sm text-burgundy"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      {/* Search Tab */}
      {tab === "search" ? (
        <div className="space-y-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void runSearch(1);
            }}
            className="grid gap-3 rounded-3xl border border-gold/30 bg-white p-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            <input
              aria-label="Minimum age"
              type="number"
              min={18}
              max={95}
              value={ageMin}
              onChange={(e) => setAgeMin(e.target.value)}
              placeholder="Min Age"
              className="rounded-xl border border-gold/45 bg-ivory-light/60 px-3 py-2.5 text-sm"
            />
            <input
              aria-label="Maximum age"
              type="number"
              min={18}
              max={95}
              value={ageMax}
              onChange={(e) => setAgeMax(e.target.value)}
              placeholder="Max Age"
              className="rounded-xl border border-gold/45 bg-ivory-light/60 px-3 py-2.5 text-sm"
            />
            <select
              aria-label="Filter by marital status"
              value={maritalStatus}
              onChange={(e) => setMaritalStatus(e.target.value)}
              className="rounded-xl border border-gold/45 bg-ivory-light/60 px-3 py-2.5 text-sm"
            >
              <option value="">Any Marital Status</option>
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
                </>
              )}
            </select>
            <select
              aria-label="Filter by country"
              value={country}
              onChange={(e) => {
                setCountry(e.target.value);
                setStateFilter("");
                setCity("");
              }}
              className="rounded-xl border border-gold/45 bg-ivory-light/60 px-3 py-2.5 text-sm"
            >
              <option value="">Any Country</option>
              {countryOptions.map((opt) => (
                <option key={opt.id} value={opt.displayValue}>
                  {opt.displayValue}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by state"
              value={stateFilter}
              onChange={(e) => {
                setStateFilter(e.target.value);
                setCity("");
              }}
              className="rounded-xl border border-gold/45 bg-ivory-light/60 px-3 py-2.5 text-sm"
            >
              <option value="">Any State / Province</option>
              {stateOptions.map((opt) => (
                <option key={opt.id} value={opt.displayValue}>
                  {opt.displayValue}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="rounded-xl border border-gold/45 bg-ivory-light/60 px-3 py-2.5 text-sm"
            >
              <option value="">Any City / Town</option>
              {cityOptions.map((opt) => (
                <option key={opt.id} value={opt.displayValue}>
                  {opt.displayValue}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by religion"
              value={religion}
              onChange={(e) => {
                setReligion(e.target.value);
                setCommunity("");
              }}
              className="rounded-xl border border-gold/45 bg-ivory-light/60 px-3 py-2.5 text-sm"
            >
              <option value="">Any Religion</option>
              {religionOptions.map((opt) => (
                <option key={opt.id} value={opt.displayValue}>
                  {opt.displayValue}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by community"
              value={community}
              onChange={(e) => setCommunity(e.target.value)}
              className="rounded-xl border border-gold/45 bg-ivory-light/60 px-3 py-2.5 text-sm"
            >
              <option value="">Any Community</option>
              {communityOptions.map((opt) => (
                <option key={opt.id} value={opt.displayValue}>
                  {opt.displayValue}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by mother tongue"
              value={motherTongue}
              onChange={(e) => setMotherTongue(e.target.value)}
              className="rounded-xl border border-gold/45 bg-ivory-light/60 px-3 py-2.5 text-sm"
            >
              <option value="">Any Mother Tongue</option>
              {motherTongueOptions.map((opt) => (
                <option key={opt.id} value={opt.displayValue}>
                  {opt.displayValue}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by education"
              value={educationLevel}
              onChange={(e) => setEducationLevel(e.target.value)}
              className="rounded-xl border border-gold/45 bg-ivory-light/60 px-3 py-2.5 text-sm"
            >
              <option value="">Any Education</option>
              {educationOptions.map((opt) => (
                <option key={opt.id} value={opt.displayValue}>
                  {opt.displayValue}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by profession"
              value={professionCategory}
              onChange={(e) => setProfessionCategory(e.target.value)}
              className="rounded-xl border border-gold/45 bg-ivory-light/60 px-3 py-2.5 text-sm"
            >
              <option value="">Any Profession</option>
              {professionOptions.map((opt) => (
                <option key={opt.id} value={opt.displayValue}>
                  {opt.displayValue}
                </option>
              ))}
            </select>
            <input
              aria-label="Search keywords"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Keywords..."
              className="rounded-xl border border-gold/45 bg-ivory-light/60 px-3 py-2.5 text-sm"
            />
            <div className="flex flex-wrap gap-2 sm:col-span-2 lg:col-span-4">
              <button
                type="submit"
                disabled={busy}
                className="inline-flex min-h-[42px] items-center justify-center rounded-full bg-burgundy px-6 py-2 text-sm font-medium text-white hover:bg-burgundy-dark disabled:opacity-60"
              >
                Apply Filters
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setAgeMin("");
                  setAgeMax("");
                  setCountry("");
                  setStateFilter("");
                  setCity("");
                  setMaritalStatus("");
                  setReligion("");
                  setCommunity("");
                  setMotherTongue("");
                  setEducationLevel("");
                  setProfessionCategory("");
                  setQuery("");
                }}
                className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-burgundy/35 bg-white px-5 py-2 text-sm font-medium text-burgundy hover:bg-ivory disabled:opacity-60"
              >
                Clear Filters
              </button>
            </div>
          </form>

          {results.length === 0 ? (
            <div className="rounded-3xl border border-gold/30 bg-white p-10 text-center">
              <p className="font-heading text-2xl font-semibold text-burgundy">
                No Matching Published Profiles Found
              </p>
              <p className="mt-2 text-sm text-charcoal-muted">
                Only verified, published, non-blocked profiles appear in
                discovery. Try widening your filters.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {results.map((item) => renderProfileCard(item))}
            </div>
          )}

          {pagination.totalPages > 1 ? (
            <div className="flex items-center justify-center gap-4">
              <button
                type="button"
                disabled={busy || pagination.page <= 1}
                onClick={() => void runSearch(pagination.page - 1)}
                className="rounded-full border border-burgundy/35 bg-white px-4 py-2 text-sm font-medium text-burgundy disabled:opacity-50"
              >
                Previous
              </button>
              <span className="text-sm text-charcoal-muted">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                disabled={busy || pagination.page >= pagination.totalPages}
                onClick={() => void runSearch(pagination.page + 1)}
                className="rounded-full border border-burgundy/35 bg-white px-4 py-2 text-sm font-medium text-burgundy disabled:opacity-50"
              >
                Next
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Recommendations Tab */}
      {tab === "recommendations" ? (
        recommendations.length === 0 ? (
          <div className="rounded-3xl border border-gold/30 bg-white p-10 text-center">
            <p className="font-heading text-2xl font-semibold text-burgundy">
              No Recommendations Available Yet
            </p>
            <p className="mt-2 text-sm text-charcoal-muted">
              Update your partner preferences in your Profile Wizard to refine
              recommendations as verified members publish profiles.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {recommendations.map((rec) =>
              renderProfileCard(rec, {
                score: rec.score,
                matchReasons: rec.matchReasons,
              })
            )}
          </div>
        )
      ) : null}

      {/* Shortlist Tab */}
      {tab === "shortlist" ? (
        shortlist.length === 0 ? (
          <div className="rounded-3xl border border-gold/30 bg-white p-10 text-center">
            <p className="font-heading text-2xl font-semibold text-burgundy">
              Your Shortlist Is Empty
            </p>
            <p className="mt-2 text-sm text-charcoal-muted">
              Bookmark profiles you would like to review calmly with your
              family.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {shortlist.map((item) => renderProfileCard(item))}
          </div>
        )
      ) : null}
    </div>
  );
}
