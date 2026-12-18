import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_CONFIG.siteUrl.replace(/\/$/, "");
  const lastModified = new Date("2026-12-18");

  const routes = [
    { path: "", priority: 1.0, changeFrequency: "weekly" as const },
    { path: "/about", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/how-it-works", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/membership", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/assisted-matchmaking", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/success-stories", priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/safety", priority: 0.85, changeFrequency: "monthly" as const },
    { path: "/contact", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/get-started", priority: 0.8, changeFrequency: "weekly" as const },
    { path: "/privacy-policy", priority: 0.6, changeFrequency: "yearly" as const },
    { path: "/terms", priority: 0.6, changeFrequency: "yearly" as const },
    { path: "/refund-policy", priority: 0.6, changeFrequency: "yearly" as const },
    { path: "/community-guidelines", priority: 0.6, changeFrequency: "yearly" as const },
    { path: "/grievance", priority: 0.7, changeFrequency: "yearly" as const },
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
