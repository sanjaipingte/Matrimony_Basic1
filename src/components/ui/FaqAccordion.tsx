"use client";

import React, { useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { FaqItem } from "@/config/faqs";

interface FaqAccordionProps {
  items: FaqItem[];
}

export function FaqAccordion({ items }: FaqAccordionProps) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const categories = [
    "All",
    ...Array.from(new Set(items.map((item) => item.category))),
  ];

  const visibleItems =
    selectedCategory === "All"
      ? items
      : items.filter((item) => item.category === selectedCategory);

  function selectCategory(category: string) {
    setSelectedCategory(category);
    const firstInCat =
      category === "All"
        ? items[0]
        : items.find((i) => i.category === category);
    setOpenId(firstInCat?.id ?? null);
  }

  function handleTabKeyDown(
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) {
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") nextIdx = (index + 1) % categories.length;
    else if (e.key === "ArrowLeft")
      nextIdx = (index - 1 + categories.length) % categories.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = categories.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      selectCategory(categories[nextIdx]);
      tabRefs.current[nextIdx]?.focus();
    }
  }

  const activeCategorySlug = selectedCategory
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");

  return (
    <div>
      <div
        role="tablist"
        aria-label="Filter safety questions by category"
        className="mb-8 flex flex-wrap gap-2"
      >
        {categories.map((category, index) => {
          const active = selectedCategory === category;
          const catSlug = category.toLowerCase().replace(/[^a-z0-9]+/g, "-");
          return (
            <button
              key={category}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              id={`faq-tab-${catSlug}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls="faq-category-tabpanel"
              tabIndex={active ? 0 : -1}
              onKeyDown={(e) => handleTabKeyDown(e, index)}
              onClick={() => selectCategory(category)}
              className={`min-h-[42px] rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                active
                  ? "bg-burgundy text-white"
                  : "border border-gold/40 bg-white text-charcoal hover:bg-ivory"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      <div
        id="faq-category-tabpanel"
        role="tabpanel"
        aria-labelledby={`faq-tab-${activeCategorySlug}`}
        className="space-y-3"
      >
        {visibleItems.map((item) => {
          const isOpen = openId === item.id;
          const panelId = `faq-panel-${item.id}`;
          const buttonId = `faq-trigger-${item.id}`;

          return (
            <div
              key={item.id}
              className="rounded-2xl border border-gold/30 bg-white shadow-xs transition-shadow hover:shadow-sm"
            >
              <h3 className="font-sans text-base font-medium text-charcoal">
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                >
                  <span>
                    <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-gold-dark">
                      {item.category}
                    </span>
                    <span className="text-base font-semibold text-burgundy sm:text-lg">
                      {item.question}
                    </span>
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`h-5 w-5 shrink-0 text-gold-dark transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </h3>
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                hidden={!isOpen}
                className="border-t border-ivory-deep/70 px-5 pb-5 pt-4 text-base text-charcoal sm:px-6"
              >
                <p className="leading-relaxed">{item.answer}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
