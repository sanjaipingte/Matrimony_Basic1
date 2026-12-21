import Link from "next/link";
import React from "react";

type Variant = "primary" | "secondary" | "outline" | "ghost";
type Size = "md" | "lg";

interface ButtonLinkProps {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
  external?: boolean;
}

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    "bg-burgundy text-white hover:bg-burgundy-dark shadow-sm border border-burgundy",
  secondary:
    "bg-gold-dark text-white hover:bg-burgundy shadow-sm border border-gold-dark",
  outline:
    "bg-white/80 text-burgundy border border-burgundy/35 hover:border-burgundy hover:bg-ivory",
  ghost:
    "bg-transparent text-burgundy hover:bg-ivory/80 border border-transparent",
};

const SIZE_CLASSES: Record<Size, string> = {
  md: "px-5 py-3 text-sm sm:text-base min-h-[44px]",
  lg: "px-7 py-3.5 text-base min-h-[48px]",
};

export function ButtonLink({
  href,
  children,
  variant = "primary",
  size = "md",
  className = "",
  external = false,
}: ButtonLinkProps) {
  const classes = `inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-wide transition-colors duration-200 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`;

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={classes}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={classes}>
      {children}
    </Link>
  );
}
