"use client";

import { useEffect, useState } from "react";
import { safeParseJson } from "@/lib/http/client-fetch";
import type { LookupValueRecord } from "@/types/database";
import type { LookupBundleResponse } from "@/services/lookups/lookup-service";

export function useLookups(categories?: string[]) {
  const [valuesByCategory, setValuesByCategory] = useState<
    Record<string, LookupValueRecord[]>
  >({});
  const [loading, setLoading] = useState(true);

  const catKey = categories ? categories.join(",") : "";

  useEffect(() => {
    let active = true;
    const url = catKey
      ? `/api/lookups?categories=${encodeURIComponent(catKey)}`
      : "/api/lookups";

    fetch(url, { cache: "no-store" })
      .then((res) => (res.ok ? safeParseJson<LookupBundleResponse>(res) : null))
      .then((data) => {
        if (!active || !data?.valuesByCategory) return;
        setValuesByCategory(data.valuesByCategory);
      })
      .catch(() => {
        // Non-fatal; forms preserve existing saved values cleanly
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [catKey]);

  function getCategory(categoryCode: string): LookupValueRecord[] {
    return valuesByCategory[categoryCode] ?? [];
  }

  /**
   * Resolves child lookup values for a dependent dropdown based on a parent's
   * code OR display value (e.g., Country "India" -> Indian states; State "Maharashtra" -> Maharashtra cities).
   * Always includes global fallback options (parentLookupId === null, e.g., Other / No bar / Not specified).
   */
  function getDependentOptions(
    childCategoryCode: string,
    parentCategoryCode: string,
    selectedParentValue: string | string[]
  ): LookupValueRecord[] {
    const children = valuesByCategory[childCategoryCode] ?? [];
    const parents = valuesByCategory[parentCategoryCode] ?? [];

    const selectedList = Array.isArray(selectedParentValue)
      ? selectedParentValue.map((v) => v.trim().toLowerCase()).filter(Boolean)
      : selectedParentValue.trim()
        ? [selectedParentValue.trim().toLowerCase()]
        : [];

    if (selectedList.length === 0) {
      return children;
    }

    const matchedParentIds = new Set(
      parents
        .filter(
          (p) =>
            selectedList.includes(p.lookupCode.toLowerCase()) ||
            selectedList.includes(p.displayValue.toLowerCase())
        )
        .map((p) => p.id)
    );

    if (matchedParentIds.size === 0) {
      return children;
    }

    return children.filter(
      (c) => c.parentLookupId === null || matchedParentIds.has(c.parentLookupId)
    );
  }

  return {
    valuesByCategory,
    loading,
    getCategory,
    getDependentOptions,
  };
}
