import type { MetadataRoute } from "next";
import { POPULAR_PAIRS } from "@/lib/currencies";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://fxconvert.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/charts`,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/currencies`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.3,
    },
  ];

  const pairRoutes: MetadataRoute.Sitemap = POPULAR_PAIRS.map(({ from, to }) => ({
    url: `${SITE_URL}/convert/${from.toLowerCase()}-to-${to.toLowerCase()}`,
    lastModified: now,
    changeFrequency: "hourly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...pairRoutes];
}
