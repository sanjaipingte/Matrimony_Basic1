"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, X } from "lucide-react";
import type { LookupValueRecord } from "@/types/database";

interface SearchableLookupSelectProps {
  id: string;
  label: string;
  options: LookupValueRecord[];
  value: string;
  onChange: (nextValue: string) => void;
  /** Whether option value uses lookupCode ("code") or displayValue ("label"). */
  valueMode?: "code" | "label";
  disabled?: boolean;
  placeholder?: string;
  allowClear?: boolean;
  allowManualOther?: boolean;
  manualPlaceholder?: string;
  showSearchThreshold?: number;
}

export function SearchableLookupSelect({
  id,
  label,
  options,
  value,
  onChange,
  valueMode = "label",
  disabled = false,
  placeholder = "Select an option...",
  allowClear = true,
  allowManualOther = false,
  manualPlaceholder = "Enter custom value...",
  showSearchThreshold = 14,
}: SearchableLookupSelectProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [manualMode, setManualMode] = useState(false);

  const optionValue = (o: LookupValueRecord) =>
    valueMode === "code" ? o.lookupCode : o.displayValue;

  const isKnownValue = useMemo(() => {
    if (!value) return true;
    const norm = value.trim().toLowerCase();
    return options.some(
      (o) =>
        optionValue(o).toLowerCase() === norm ||
        o.lookupCode.toLowerCase() === norm ||
        o.displayValue.toLowerCase() === norm
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options, value, valueMode]);

  // Normalize saved value to matching option value if matched case-insensitively
  const resolvedSelectValue = useMemo(() => {
    if (!value) return "";
    const norm = value.trim().toLowerCase();
    const matched = options.find(
      (o) =>
        optionValue(o).toLowerCase() === norm ||
        o.lookupCode.toLowerCase() === norm ||
        o.displayValue.toLowerCase() === norm
    );
    return matched ? optionValue(matched) : value;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options, value, valueMode]);

  const filteredOptions = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) =>
        o.displayValue.toLowerCase().includes(q) ||
        o.lookupCode.toLowerCase().includes(q)
    );
  }, [options, searchTerm]);

  const showSearch = options.length >= showSearchThreshold;
  const showManualInput =
    allowManualOther &&
    (manualMode ||
      resolvedSelectValue.toLowerCase() === "other" ||
      (!isKnownValue && Boolean(value)));

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label htmlFor={id} className="block text-sm font-medium text-burgundy">
          {label}
        </label>
        {allowClear && value && !disabled ? (
          <button
            type="button"
            onClick={() => {
              setManualMode(false);
              setSearchTerm("");
              onChange("");
            }}
            className="inline-flex items-center gap-0.5 text-[11px] font-medium text-charcoal-muted hover:text-burgundy"
          >
            <X className="h-3 w-3" aria-hidden="true" />
            Clear
          </button>
        ) : null}
      </div>

      {showSearch && !disabled ? (
        <input
          type="text"
          aria-label={`Search ${label}`}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder={`Search ${label.toLowerCase()}...`}
          className="mb-1.5 w-full rounded-xl border border-gold/35 bg-white px-3 py-1.5 text-xs text-charcoal"
        />
      ) : null}

      <select
        id={id}
        disabled={disabled}
        value={isKnownValue ? resolvedSelectValue : "__custom__"}
        onChange={(e) => {
          const v = e.target.value;
          if (v === "__custom__") {
            setManualMode(true);
            return;
          }
          if (v.toLowerCase() === "other" && allowManualOther) {
            setManualMode(true);
            onChange(v);
            return;
          }
          setManualMode(false);
          onChange(v);
        }}
        className="w-full rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-2.5 text-base disabled:opacity-60"
      >
        <option value="">{placeholder}</option>
        {!isKnownValue && value ? (
          <option value="__custom__">{value} (Saved)</option>
        ) : null}
        {filteredOptions.map((opt) => (
          <option key={opt.id} value={optionValue(opt)}>
            {opt.displayValue}
          </option>
        ))}
      </select>

      {showManualInput && !disabled ? (
        <input
          type="text"
          aria-label={`Custom ${label}`}
          value={value.toLowerCase() === "other" ? "" : value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={manualPlaceholder}
          className="mt-2 w-full rounded-xl border border-gold/45 bg-white px-3.5 py-2 text-sm text-charcoal"
        />
      ) : null}
    </div>
  );
}

interface MultiSelectLookupControlProps {
  id: string;
  label: string;
  options: LookupValueRecord[];
  wildcards?: LookupValueRecord[];
  selectedValues: string[];
  onChange: (nextValues: string[]) => void;
  valueMode?: "code" | "label";
  disabled?: boolean;
  allowCustom?: boolean;
  placeholder?: string;
}

export function MultiSelectLookupControl({
  id,
  label,
  options,
  wildcards = [],
  selectedValues,
  onChange,
  valueMode = "label",
  disabled = false,
  allowCustom = false,
  placeholder,
}: MultiSelectLookupControlProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [customEntry, setCustomEntry] = useState("");
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    function handleOutsideClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const getVal = (o: LookupValueRecord) =>
    valueMode === "code" ? o.lookupCode : o.displayValue;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) =>
        o.displayValue.toLowerCase().includes(q) ||
        o.lookupCode.toLowerCase().includes(q)
    );
  }, [options, search]);

  function toggleValue(val: string) {
    if (disabled) return;
    const exists = selectedValues.some(
      (s) => s.toLowerCase() === val.toLowerCase()
    );
    if (exists) {
      onChange(
        selectedValues.filter((s) => s.toLowerCase() !== val.toLowerCase())
      );
    } else {
      onChange([...selectedValues, val]);
    }
  }

  function handleAddCustom() {
    const trimmed = customEntry.trim();
    if (!trimmed || disabled) return;
    if (!selectedValues.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      onChange([...selectedValues, trimmed]);
    }
    setCustomEntry("");
  }

  const resolvedLabels = selectedValues.map((val) => {
    const matched = options.find(
      (o) =>
        getVal(o).toLowerCase() === val.toLowerCase() ||
        o.lookupCode.toLowerCase() === val.toLowerCase()
    );
    return matched ? matched.displayValue : val;
  });

  const triggerText =
    resolvedLabels.length === 0
      ? (placeholder ?? `Select ${label.toLowerCase()}...`)
      : resolvedLabels.length <= 3
        ? resolvedLabels.join(", ")
        : `${resolvedLabels.slice(0, 2).join(", ")} +${resolvedLabels.length - 2} more`;

  return (
    <div ref={containerRef} className="relative">
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-burgundy">
          {label}
        </label>
        <div className="flex flex-wrap items-center gap-1.5">
          {wildcards.slice(0, 3).map((w) => {
            const wVal = w.displayValue;
            const active = selectedValues.some(
              (s) => s.toLowerCase() === wVal.toLowerCase()
            );
            return (
              <button
                key={w.id}
                type="button"
                disabled={disabled}
                onClick={() => onChange(active ? [] : [wVal])}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                  active
                    ? "bg-burgundy text-white"
                    : "border border-gold/45 bg-white text-burgundy hover:bg-ivory"
                }`}
              >
                {w.displayValue}
              </button>
            );
          })}
          {selectedValues.length > 0 && !disabled ? (
            <button
              type="button"
              onClick={() => onChange([])}
              className="text-[11px] font-medium text-charcoal-muted underline hover:text-burgundy"
            >
              Clear ({selectedValues.length})
            </button>
          ) : null}
        </div>
      </div>

      {/* Dropdown Trigger */}
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex min-h-[46px] w-full items-center justify-between gap-2 rounded-xl border border-gold/45 bg-ivory-light/60 px-4 py-2.5 text-left text-base text-charcoal transition-colors hover:border-burgundy/50 disabled:opacity-60"
      >
        <span
          className={`min-w-0 truncate ${
            resolvedLabels.length === 0 ? "text-charcoal-muted" : "text-charcoal"
          }`}
        >
          {triggerText}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-burgundy transition-transform ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {/* Dropdown Menu Panel */}
      {open && !disabled ? (
        <div
          role="listbox"
          aria-multiselectable="true"
          aria-label={label}
          className="absolute left-0 right-0 z-30 mt-1.5 rounded-2xl border border-gold/50 bg-white p-3 shadow-lg"
        >
          <input
            type="text"
            aria-label={`Search ${label}`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${label.toLowerCase()}...`}
            className="w-full rounded-xl border border-gold/40 bg-ivory-light/60 px-3 py-2 text-xs text-charcoal"
          />

          <div className="mt-2 max-h-52 overflow-y-auto divide-y divide-gold/10">
            {filtered.length === 0 ? (
              <p className="px-2 py-3 text-center text-xs text-charcoal-muted">
                No matching options found.
              </p>
            ) : (
              filtered.slice(0, 80).map((opt) => {
                const val = getVal(opt);
                const selected = selectedValues.some(
                  (s) =>
                    s.toLowerCase() === val.toLowerCase() ||
                    s.toLowerCase() === opt.lookupCode.toLowerCase()
                );
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => toggleValue(val)}
                    className={`flex w-full items-center justify-between gap-2 px-2.5 py-2 text-left text-xs transition-colors hover:bg-ivory ${
                      selected
                        ? "bg-ivory-light font-semibold text-burgundy"
                        : "text-charcoal"
                    }`}
                  >
                    <span>{opt.displayValue}</span>
                    {selected ? (
                      <Check
                        className="h-3.5 w-3.5 shrink-0 text-burgundy"
                        aria-hidden="true"
                      />
                    ) : null}
                  </button>
                );
              })
            )}
            {filtered.length > 80 ? (
              <p className="px-2.5 py-2 text-[11px] text-charcoal-muted">
                Type in the search box above to narrow {filtered.length - 80}{" "}
                more options...
              </p>
            ) : null}
          </div>

          {allowCustom ? (
            <div className="mt-2 flex gap-1.5 border-t border-gold/20 pt-2">
              <input
                type="text"
                aria-label={`Add other ${label}`}
                value={customEntry}
                onChange={(e) => setCustomEntry(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddCustom();
                  }
                }}
                placeholder="Add custom / Other..."
                className="min-w-0 flex-1 rounded-xl border border-gold/40 bg-ivory-light/50 px-2.5 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={handleAddCustom}
                className="rounded-full border border-burgundy/35 bg-white px-3 py-1 text-xs font-medium text-burgundy hover:bg-ivory"
              >
                Add
              </button>
            </div>
          ) : null}

          <div className="mt-2 flex justify-end border-t border-gold/20 pt-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full bg-burgundy px-4 py-1 text-xs font-medium text-white hover:bg-burgundy-dark"
            >
              Done
            </button>
          </div>
        </div>
      ) : null}

      {/* Selected Removable Tags */}
      {selectedValues.length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {selectedValues.map((val, idx) => (
            <span
              key={val}
              className="inline-flex items-center gap-1 rounded-full bg-burgundy px-3 py-1 text-xs font-medium text-white"
            >
              {resolvedLabels[idx]}
              {!disabled ? (
                <button
                  type="button"
                  aria-label={`Remove ${resolvedLabels[idx]}`}
                  onClick={() => toggleValue(val)}
                  className="rounded-full p-0.5 hover:bg-white/20"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              ) : null}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
