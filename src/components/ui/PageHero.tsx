import React from "react";

interface PageHeroProps {
  eyebrow: string;
  title: string;
  description: string;
  children?: React.ReactNode;
}

export function PageHero({
  eyebrow,
  title,
  description,
  children,
}: PageHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-gold/25 bg-ivory py-14 sm:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold/15 blur-3xl"
      />
      <div className="saanjh-container relative">
        <div className="max-w-3xl">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-gold-dark">
            {eyebrow}
          </p>
          <h1 className="font-heading text-4xl font-semibold text-burgundy sm:text-5xl">
            {title}
          </h1>
          <p className="mt-5 text-base text-charcoal sm:text-lg leading-relaxed">
            {description}
          </p>
          {children ? <div className="mt-7">{children}</div> : null}
        </div>
      </div>
    </section>
  );
}
