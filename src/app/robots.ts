import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = SITE_CONFIG.siteUrl.replace(/\/$/, "");
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/admin/",
        "/profile",
        "/onboarding",
        "/verify",
        "/discover",
        "/interests",
        "/consent",
        "/billing",
        "/support",
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
