import Image from "next/image";
import React from "react";
import type { MarketingImage } from "@/config/images";

interface EditorialImageProps {
  image: MarketingImage;
  priority?: boolean;
  className?: string;
  aspectClass?: string;
  caption?: string;
}

/**
 * Displays approved portrait marketing photography inside a refined editorial frame
 * near native dimensions, cropping subtle baked-in edge corners cleanly.
 */
export function EditorialImage({
  image,
  priority = false,
  className = "",
  aspectClass = "aspect-[3/5]",
  caption,
}: EditorialImageProps) {
  return (
    <figure className={`flex flex-col items-center ${className}`}>
      <div
        className={`relative w-full overflow-hidden rounded-2xl border border-gold/35 bg-ivory shadow-[0_14px_34px_-18px_rgba(48,40,36,0.35)] ${aspectClass}`}
      >
        <Image
          src={image.src}
          alt={image.alt}
          fill
          priority={priority}
          sizes="(max-width: 640px) 85vw, (max-width: 1024px) 320px, 300px"
          className="object-cover scale-[1.04]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/25"
        />
      </div>
      {caption ? (
        <figcaption className="mt-2.5 text-center text-xs text-charcoal-muted">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
