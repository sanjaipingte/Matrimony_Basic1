"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Database,
  Edit3,
  Lock,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import { extractApiError, safeParseJson } from "@/lib/http/client-fetch";
import type { LookupCategoryRecord, LookupValueRecord } from "@/types/database";
import type {
  LookupCategorySummary,
  LookupValueWithUsage,
} from "@/services/lookups/lookup-service";

export function AdminLookupManager({
  canManage,
}: {
  canManage: boolean;
}) {
  const [categories, setCategories] = useState<LookupCategorySummary[]>([]);
  const [categorySearch, setCategorySearch] = useState("");
  const [selectedCategoryCode, setSelectedCategoryCode] =
    useState<string>("religion");

  const [activeCategory, setActiveCategory] =
    useState<LookupCategoryRecord | null>(null);
  const [parentOptions, setParentOptions] = useState<LookupValueRecord[]>([]);
  const [values, setValues] = useState<LookupValueWithUsage[]>([]);
  const [valueSearch, setValueSearch] = useState("");
  const [includeInactive, setIncludeInactive] = useState(true);

  const [newCode, setNewCode] = useState("");
  const [newLabel, setNewLabel] = useState("");
  const [newParentId, setNewParentId] = useState("");
  const [newOrder, setNewOrder] = useState("100");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState("");
  const [editOrder, setEditOrder] = useState("0");
  const [editParentId, setEditParentId] = useState("");

  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [refreshTick, setRefreshTick] = useState(0);

  const triggerRefresh = useCallback(() => {
    setRefreshTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/lookups", { cache: "no-store" })
      .then((res) =>
        res.ok
          ? safeParseJson<{
              categories?: LookupCategorySummary[];
              error?: { message?: string };
            }>(res)
          : null
      )
      .then((data) => {
        if (active && data?.categories) {
          setCategories(data.categories);
        }
      })
      .catch(() => {
        // Non-blocking
      });
    return () => {
      active = false;
    };
  }, [refreshTick]);

  useEffect(() => {
    if (!selectedCategoryCode) return;
    let active = true;
    const params = new URLSearchParams({
      categoryCode: selectedCategoryCode,
      includeInactive: String(includeInactive),
    });
    if (valueSearch.trim()) params.set("search", valueSearch.trim());

    fetch(`/api/admin/lookups?${params.toString()}`, {
      cache: "no-store",
    })
      .then(async (res) => {
        const data = await safeParseJson<{
          category?: LookupCategoryRecord;
          parentOptions?: LookupValueRecord[];
          values?: LookupValueWithUsage[];
          error?: { message?: string };
        }>(res);
        if (!active) return;
        if (!res.ok || !data?.category) {
          setErrorMsg(extractApiError(data, "Could not load lookup values."));
          return;
        }
        setErrorMsg(null);
        setActiveCategory(data.category);
        setParentOptions(data.parentOptions ?? []);
        setValues(data.values ?? []);
      })
      .catch(() => {
        if (active) {
          setErrorMsg("Network error while loading lookup values.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedCategoryCode, valueSearch, includeInactive, refreshTick]);

  const filteredCategories = useMemo(() => {
    const q = categorySearch.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (c) =>
        c.categoryName.toLowerCase().includes(q) ||
        c.categoryCode.toLowerCase().includes(q) ||
        c.sourceReference.toLowerCase().includes(q)
    );
  }, [categories, categorySearch]);

  async function handleCreateValue(e: React.FormEvent) {
    e.preventDefault();
    if (!activeCategory) return;
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/admin/lookups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          categoryCode: activeCategory.categoryCode,
          lookupCode: newCode.trim(),
          displayValue: newLabel.trim(),
          parentLookupId: newParentId || null,
          displayOrder: Number(newOrder) || 100,
          isActive: true,
        }),
      });
      const data = await safeParseJson<{
        value?: LookupValueRecord;
        error?: { message?: string };
      }>(res);
      if (!res.ok || !data?.value) {
        setErrorMsg(extractApiError(data, "Could not add lookup value."));
        return;
      }
      setNewCode("");
      setNewLabel("");
      setNewParentId("");
      setNewOrder("100");
      setStatusMsg(
        `Added '${data.value.displayValue}' (${data.value.lookupCode}) to ${activeCategory.categoryName}.`
      );
      triggerRefresh();
    } catch {
      setErrorMsg("Network error while creating lookup value.");
    } finally {
      setBusy(false);
    }
  }

  function startEditing(val: LookupValueWithUsage) {
    setEditingId(val.id);
    setEditLabel(val.displayValue);
    setEditOrder(String(val.displayOrder));
    setEditParentId(val.parentLookupId ?? "");
    setErrorMsg(null);
    setStatusMsg(null);
  }

  async function handleSaveEdit(valId: string) {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/admin/lookups/${valId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayValue: editLabel.trim(),
          displayOrder: Number(editOrder) || 0,
          parentLookupId: activeCategory?.parentCategoryCode
            ? editParentId || null
            : undefined,
        }),
      });
      const data = await safeParseJson<{
        value?: LookupValueRecord;
        error?: { message?: string };
      }>(res);
      if (!res.ok || !data?.value) {
        setErrorMsg(extractApiError(data, "Could not update lookup value."));
        return;
      }
      setEditingId(null);
      setStatusMsg(`Updated '${data.value.displayValue}' cleanly.`);
      triggerRefresh();
    } catch {
      setErrorMsg("Network error while updating lookup value.");
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleActive(val: LookupValueWithUsage) {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/admin/lookups/${val.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !val.isActive }),
      });
      const data = await safeParseJson<{
        value?: LookupValueRecord;
        error?: { message?: string };
      }>(res);
      if (!res.ok || !data?.value) {
        setErrorMsg(extractApiError(data, "Could not toggle active status."));
        return;
      }
      setStatusMsg(
        `'${val.displayValue}' is now ${data.value.isActive ? "Active" : "Inactive"}. Existing profiles retaining this value remain intact.`
      );
      triggerRefresh();
    } catch {
      setErrorMsg("Network error while toggling active status.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteValue(val: LookupValueWithUsage) {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/admin/lookups/${val.id}`, {
        method: "DELETE",
      });
      const data = await safeParseJson<{
        deleted?: boolean;
        error?: { message?: string };
      }>(res);
      if (!res.ok) {
        setErrorMsg(extractApiError(data, "Could not delete lookup value."));
        return;
      }
      setStatusMsg(`Deleted unreferenced lookup '${val.displayValue}'.`);
      triggerRefresh();
    } catch {
      setErrorMsg("Network error while deleting lookup value.");
    } finally {
      setBusy(false);
    }
  }

  const isSystemLocked = Boolean(activeCategory?.isSystem);

  return (
    <section className="rounded-3xl border border-gold/35 bg-white p-6 shadow-xs sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-burgundy">
            <Database className="h-5 w-5 text-gold-dark" aria-hidden="true" />
            <h2 className="font-heading text-2xl font-semibold">
              Centralized Lookup Management ({categories.length} Categories)
            </h2>
          </div>
          <p className="mt-1 text-xs text-charcoal-muted sm:text-sm">
            Manage all 42 workbook lookups and SAANJH reference categories from
            PostgreSQL. Updates reflect immediately in member forms and search
            filters. Deactivation is preferred over deletion; referenced and
            system-controlled values are strictly protected.
          </p>
        </div>
        <button
          type="button"
          onClick={() => triggerRefresh()}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-gold/50 bg-ivory px-4 py-1.5 text-xs font-medium text-burgundy hover:bg-gold/20"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Refresh Lookups
        </button>
      </div>

      {statusMsg ? (
        <p
          role="status"
          className="mt-4 rounded-xl border border-gold/45 bg-ivory-light px-4 py-2.5 text-xs font-medium text-burgundy sm:text-sm"
        >
          {statusMsg}
        </p>
      ) : null}

      {errorMsg ? (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-burgundy/40 bg-ivory px-4 py-2.5 text-xs font-medium text-burgundy sm:text-sm"
        >
          {errorMsg}
        </p>
      ) : null}

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Left Sidebar: Categories List */}
        <div className="space-y-3 lg:col-span-4">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-muted"
              aria-hidden="true"
            />
            <input
              type="text"
              aria-label="Filter lookup categories"
              value={categorySearch}
              onChange={(e) => setCategorySearch(e.target.value)}
              placeholder="Search 50 categories..."
              className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 py-2 pl-9 pr-3 text-xs text-charcoal sm:text-sm"
            />
          </div>

          <div className="max-h-[520px] space-y-1.5 overflow-y-auto rounded-2xl border border-gold/25 bg-ivory-light/40 p-2">
            {filteredCategories.map((cat) => {
              const selected = cat.categoryCode === selectedCategoryCode;
              return (
                <button
                  key={cat.categoryCode}
                  type="button"
                  onClick={() => {
                    setSelectedCategoryCode(cat.categoryCode);
                    setEditingId(null);
                    setStatusMsg(null);
                    setErrorMsg(null);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                    selected
                      ? "bg-burgundy text-white"
                      : "bg-white text-charcoal hover:bg-ivory"
                  }`}
                >
                  <span className="min-w-0 truncate font-medium">
                    {cat.categoryName}
                    {cat.parentCategoryCode ? (
                      <span
                        className={`block text-[10px] ${
                          selected ? "text-ivory/80" : "text-charcoal-muted"
                        }`}
                      >
                        Child of {cat.parentCategoryCode}
                      </span>
                    ) : null}
                  </span>
                  <span className="flex shrink-0 items-center gap-1">
                    {cat.isSystem ? (
                      <Lock
                        className="h-3 w-3 opacity-80"
                        aria-label="System protected"
                      />
                    ) : null}
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        selected
                          ? "bg-white/20 text-white"
                          : "bg-ivory text-burgundy"
                      }`}
                    >
                      {cat.activeValues}/{cat.totalValues}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Panel: Selected Category Values & Management */}
        <div className="space-y-4 lg:col-span-8">
          {activeCategory ? (
            <>
              <div className="rounded-2xl border border-gold/30 bg-ivory-light/70 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-heading text-xl font-semibold text-burgundy">
                      {activeCategory.categoryName}
                    </h3>
                    <p className="text-xs text-charcoal-muted">
                      Code: <code>{activeCategory.categoryCode}</code> · Type:{" "}
                      <strong>{activeCategory.lookupType}</strong> · Source:{" "}
                      {activeCategory.sourceReference}
                    </p>
                  </div>
                  {isSystemLocked ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-burgundy px-3 py-1 text-[11px] font-semibold text-white">
                      <Lock className="h-3 w-3" aria-hidden="true" />
                      System-Protected Status
                    </span>
                  ) : null}
                </div>
                {activeCategory.parentCategoryCode ? (
                  <p className="mt-1.5 text-xs text-burgundy">
                    Hierarchical Dependency: Child of{" "}
                    <strong>{activeCategory.parentCategoryCode}</strong>
                  </p>
                ) : null}
              </div>

              {/* Add Lookup Value Form */}
              {canManage && !isSystemLocked ? (
                <form
                  onSubmit={handleCreateValue}
                  className="grid gap-3 rounded-2xl border border-gold/30 bg-white p-4 sm:grid-cols-12"
                >
                  <div className="sm:col-span-3">
                    <label
                      htmlFor="lk-new-code"
                      className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-gold-dark"
                    >
                      Lookup Code
                    </label>
                    <input
                      id="lk-new-code"
                      type="text"
                      required
                      value={newCode}
                      onChange={(e) => setNewCode(e.target.value)}
                      placeholder="e.g. solapur_city"
                      className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label
                      htmlFor="lk-new-label"
                      className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-gold-dark"
                    >
                      Display Value
                    </label>
                    <input
                      id="lk-new-label"
                      type="text"
                      required
                      value={newLabel}
                      onChange={(e) => setNewLabel(e.target.value)}
                      placeholder="e.g. Solapur"
                      className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-3 py-2 text-xs"
                    />
                  </div>
                  {activeCategory.parentCategoryCode ? (
                    <div className="sm:col-span-3">
                      <label
                        htmlFor="lk-new-parent"
                        className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-gold-dark"
                      >
                        Parent ({activeCategory.parentCategoryCode})
                      </label>
                      <select
                        id="lk-new-parent"
                        value={newParentId}
                        onChange={(e) => setNewParentId(e.target.value)}
                        className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-2.5 py-2 text-xs"
                      >
                        <option value="">None (Global)</option>
                        {parentOptions.map((po) => (
                          <option key={po.id} value={po.id}>
                            {po.displayValue}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="lk-new-order"
                        className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-gold-dark"
                      >
                        Sequence
                      </label>
                      <input
                        id="lk-new-order"
                        type="number"
                        min={0}
                        value={newOrder}
                        onChange={(e) => setNewOrder(e.target.value)}
                        className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-3 py-2 text-xs"
                      />
                    </div>
                  )}
                  <div className="flex items-end sm:col-span-2">
                    <button
                      type="submit"
                      disabled={busy}
                      className="inline-flex min-h-[36px] w-full items-center justify-center gap-1 rounded-full bg-burgundy px-3 py-2 text-xs font-medium text-white hover:bg-burgundy-dark disabled:opacity-60"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Add
                    </button>
                  </div>
                </form>
              ) : null}

              {/* Search & Filter Controls for Values */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[200px]">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-muted"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    aria-label="Search values in selected category"
                    value={valueSearch}
                    onChange={(e) => setValueSearch(e.target.value)}
                    placeholder={`Search values in ${activeCategory.categoryName}...`}
                    className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 py-2 pl-9 pr-3 text-xs"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs text-charcoal">
                  <input
                    type="checkbox"
                    checked={includeInactive}
                    onChange={(e) => setIncludeInactive(e.target.checked)}
                    className="accent-burgundy"
                  />
                  Show inactive values
                </label>
              </div>

              {/* Lookup Values Table */}
              <div className="max-h-[420px] overflow-auto rounded-2xl border border-gold/25">
                <table className="w-full min-w-[640px] text-left text-xs">
                  <thead className="sticky top-0 bg-ivory text-[11px] uppercase text-gold-dark">
                    <tr>
                      <th className="px-3 py-2.5">Display Value</th>
                      <th className="px-3 py-2.5">Code</th>
                      {activeCategory.parentCategoryCode ? (
                        <th className="px-3 py-2.5">Parent</th>
                      ) : null}
                      <th className="px-3 py-2.5">Seq</th>
                      <th className="px-3 py-2.5">Usage / Deps</th>
                      <th className="px-3 py-2.5">Status</th>
                      {canManage && !isSystemLocked ? (
                        <th className="px-3 py-2.5">Actions</th>
                      ) : null}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gold/15 bg-white">
                    {loading ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-6 text-center text-charcoal-muted">
                          Loading lookup values...
                        </td>
                      </tr>
                    ) : values.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-6 text-center text-charcoal-muted">
                          No matching lookup values found.
                        </td>
                      </tr>
                    ) : (
                      values.map((val) => {
                        const isEditing = editingId === val.id;
                        const canSafelyDelete =
                          !val.isSystem &&
                          val.childCount === 0 &&
                          val.profileUsageCount === 0;
                        return (
                          <tr
                            key={val.id}
                            className={val.isActive ? "" : "bg-ivory-light/70 opacity-75"}
                          >
                            <td className="px-3 py-2.5 font-medium text-burgundy">
                              {isEditing ? (
                                <input
                                  type="text"
                                  value={editLabel}
                                  onChange={(e) => setEditLabel(e.target.value)}
                                  className="w-full rounded-lg border border-gold/50 px-2 py-1 text-xs"
                                />
                              ) : (
                                val.displayValue
                              )}
                            </td>
                            <td className="px-3 py-2.5 font-mono text-[11px] text-charcoal-muted">
                              {val.lookupCode}
                            </td>
                            {activeCategory.parentCategoryCode ? (
                              <td className="px-3 py-2.5 text-charcoal-muted">
                                {isEditing ? (
                                  <select
                                    value={editParentId}
                                    onChange={(e) => setEditParentId(e.target.value)}
                                    className="rounded-lg border border-gold/50 px-2 py-1 text-xs"
                                  >
                                    <option value="">None (Global)</option>
                                    {parentOptions.map((po) => (
                                      <option key={po.id} value={po.id}>
                                        {po.displayValue}
                                      </option>
                                    ))}
                                  </select>
                                ) : (
                                  val.parentDisplayValue ?? "—"
                                )}
                              </td>
                            ) : null}
                            <td className="px-3 py-2.5">
                              {isEditing ? (
                                <input
                                  type="number"
                                  min={0}
                                  value={editOrder}
                                  onChange={(e) => setEditOrder(e.target.value)}
                                  className="w-16 rounded-lg border border-gold/50 px-2 py-1 text-xs"
                                />
                              ) : (
                                val.displayOrder
                              )}
                            </td>
                            <td className="px-3 py-2.5 text-charcoal-muted">
                              <span title="Profiles or preferences using this value">
                                {val.profileUsageCount} profile
                                {val.profileUsageCount === 1 ? "" : "s"}
                              </span>
                              {val.childCount > 0 ? (
                                <span className="ml-1.5 rounded-full bg-ivory px-2 py-0.5 text-[10px] font-medium text-burgundy">
                                  {val.childCount} children
                                </span>
                              ) : null}
                            </td>
                            <td className="px-3 py-2.5">
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                  val.isActive
                                    ? "bg-burgundy text-white"
                                    : "border border-gold/50 bg-ivory text-charcoal-muted"
                                }`}
                              >
                                {val.isActive ? "Active" : "Inactive"}
                              </span>
                            </td>
                            {canManage && !isSystemLocked ? (
                              <td className="px-3 py-2.5">
                                {isEditing ? (
                                  <div className="flex gap-1.5">
                                    <button
                                      type="button"
                                      disabled={busy}
                                      onClick={() => handleSaveEdit(val.id)}
                                      className="rounded-full bg-burgundy px-2.5 py-1 text-[11px] font-medium text-white"
                                    >
                                      Save
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingId(null)}
                                      className="rounded-full border border-gold/45 px-2.5 py-1 text-[11px] text-charcoal"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                ) : (
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <button
                                      type="button"
                                      disabled={busy}
                                      onClick={() => startEditing(val)}
                                      className="inline-flex items-center gap-1 rounded-full border border-gold/45 bg-ivory-light px-2.5 py-1 text-[11px] font-medium text-burgundy hover:bg-ivory"
                                    >
                                      <Edit3 className="h-3 w-3" aria-hidden="true" />
                                      Edit
                                    </button>
                                    <button
                                      type="button"
                                      disabled={busy}
                                      onClick={() => handleToggleActive(val)}
                                      className="rounded-full border border-burgundy/35 bg-white px-2.5 py-1 text-[11px] font-medium text-burgundy hover:bg-ivory"
                                    >
                                      {val.isActive ? "Deactivate" : "Activate"}
                                    </button>
                                    {canSafelyDelete ? (
                                      <button
                                        type="button"
                                        disabled={busy}
                                        onClick={() => handleDeleteValue(val)}
                                        title="Delete unreferenced lookup value"
                                        className="inline-flex items-center rounded-full border border-burgundy/25 px-2 py-1 text-[11px] text-charcoal-muted hover:text-burgundy"
                                      >
                                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                                      </button>
                                    ) : null}
                                  </div>
                                )}
                              </td>
                            ) : null}
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </section>
  );
}
