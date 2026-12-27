// @vitest-environment jsdom
import React, { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import {
  MultiSelectLookupControl,
  SearchableLookupSelect,
} from "@/components/lookups/LookupControls";
import type { LookupValueRecord } from "@/types/database";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const SAMPLE_OPTIONS: LookupValueRecord[] = [
  {
    id: "1",
    categoryId: "c1",
    categoryCode: "city_town",
    lookupCode: "in-mh_pune",
    displayValue: "Pune",
    parentLookupId: "s1",
    displayOrder: 1,
    isActive: true,
    isSystem: false,
    metadata: {},
    createdAt: "2026-12-26T00:00:00.000Z",
    updatedAt: "2026-12-26T00:00:00.000Z",
  },
  {
    id: "2",
    categoryId: "c1",
    categoryCode: "city_town",
    lookupCode: "in-mh_mumbai",
    displayValue: "Mumbai",
    parentLookupId: "s1",
    displayOrder: 2,
    isActive: true,
    isSystem: false,
    metadata: {},
    createdAt: "2026-12-26T00:00:00.000Z",
    updatedAt: "2026-12-26T00:00:00.000Z",
  },
  {
    id: "3",
    categoryId: "c1",
    categoryCode: "city_town",
    lookupCode: "other",
    displayValue: "Other",
    parentLookupId: null,
    displayOrder: 999,
    isActive: true,
    isSystem: false,
    metadata: {},
    createdAt: "2026-12-26T00:00:00.000Z",
    updatedAt: "2026-12-26T00:00:00.000Z",
  },
];

const WILDCARDS: LookupValueRecord[] = [
  {
    id: "w1",
    categoryId: "cw",
    categoryCode: "preference_wildcard",
    lookupCode: "no_preference",
    displayValue: "No preference",
    parentLookupId: null,
    displayOrder: 1,
    isActive: true,
    isSystem: false,
    metadata: { isWildcard: true },
    createdAt: "2026-12-26T00:00:00.000Z",
    updatedAt: "2026-12-26T00:00:00.000Z",
  },
];

function SingleSelectHarness({ initial = "" }: { initial?: string }) {
  const [val, setVal] = useState(initial);
  return (
    <div>
      <SearchableLookupSelect
        id="city-select"
        label="City"
        options={SAMPLE_OPTIONS}
        value={val}
        onChange={setVal}
        allowManualOther={true}
        showSearchThreshold={2}
      />
      <output data-testid="single-out">{val}</output>
    </div>
  );
}

function MultiSelectHarness() {
  const [vals, setVals] = useState<string[]>([]);
  return (
    <div>
      <MultiSelectLookupControl
        id="cities-multi"
        label="Preferred Cities"
        options={SAMPLE_OPTIONS}
        wildcards={WILDCARDS}
        selectedValues={vals}
        onChange={setVals}
        allowCustom={true}
      />
      <output data-testid="multi-out">{vals.join("|")}</output>
    </div>
  );
}

describe("SAANJH Matrimony — Lookup Dropdown & Multi-Select UI Controls", () => {
  it("supports searching, selecting, clearing, manual Other entry, and preserving inactive/legacy saved values", () => {
    const { unmount } = render(<SingleSelectHarness initial="Legacy Town" />);
    // Existing/inactive value is preserved cleanly
    expect(screen.getByText("Legacy Town (Saved)")).toBeTruthy();

    // Clear resets selection
    fireEvent.click(screen.getByRole("button", { name: /Clear/i }));
    expect(screen.getByTestId("single-out").textContent).toBe("");

    // Search narrows dropdown
    fireEvent.change(screen.getByLabelText(/Search City/i), {
      target: { value: "Pun" },
    });
    fireEvent.change(screen.getByLabelText(/^City$/i), {
      target: { value: "Pune" },
    });
    expect(screen.getByTestId("single-out").textContent).toBe("Pune");

    // Selecting Other reveals manual custom input
    fireEvent.change(screen.getByLabelText(/Search City/i), {
      target: { value: "" },
    });
    fireEvent.change(screen.getByLabelText(/^City$/i), {
      target: { value: "Other" },
    });
    fireEvent.change(screen.getByLabelText(/Custom City/i), {
      target: { value: "Baramati" },
    });
    expect(screen.getByTestId("single-out").textContent).toBe("Baramati");
    unmount();
  });

  it("supports multi-select dropdown toggle, search, wildcard No preference, custom Other entry, and Clear", () => {
    render(<MultiSelectHarness />);

    // Open the dropdown
    fireEvent.click(
      screen.getByRole("button", { name: /Preferred Cities/i })
    );
    fireEvent.click(screen.getByRole("option", { name: "Pune" }));
    fireEvent.click(screen.getByRole("option", { name: "Mumbai" }));
    expect(screen.getByTestId("multi-out").textContent).toBe("Pune|Mumbai");

    // Custom Other entry adds cleanly inside dropdown
    fireEvent.change(screen.getByLabelText(/Add other Preferred Cities/i), {
      target: { value: "Satara" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    expect(screen.getByTestId("multi-out").textContent).toBe(
      "Pune|Mumbai|Satara"
    );

    // Close dropdown via Done
    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(screen.queryByRole("listbox")).toBeNull();

    // Wildcard replaces selection cleanly
    fireEvent.click(screen.getByRole("button", { name: "No preference" }));
    expect(screen.getByTestId("multi-out").textContent).toBe("No preference");

    // Clear resets all selections
    fireEvent.click(screen.getByRole("button", { name: /Clear/i }));
    expect(screen.getByTestId("multi-out").textContent).toBe("");
  });
});
