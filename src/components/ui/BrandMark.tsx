import React from "react";

interface BrandMarkProps {
  size?: number;
  className?: string;
}

export function BrandMark({ size = 38, className = "" }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="64" height="64" rx="16" fill="#553C37" />
      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="13"
        stroke="#B88C64"
        strokeWidth="1.75"
      />
      <path
        d="M21 43C24 31 32 23 43 21"
        stroke="#F2E9DF"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="32" cy="24" r="6" stroke="#B88C64" strokeWidth="2.2" />
      <path
        d="M18 44H46"
        stroke="#B88C64"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
