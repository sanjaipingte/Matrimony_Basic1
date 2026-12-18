import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/config/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_CONFIG.brandName,
    short_name: SITE_CONFIG.shortName,
    description: SITE_CONFIG.homepageSubheadline,
    start_url: "/",
    display: "standalone",
    background_color: "#FAF6F1",
    theme_color: "#553C37",
    lang: "en-IN",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
