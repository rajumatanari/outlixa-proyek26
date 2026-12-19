import type { MetadataRoute } from "next";
import { envPublik } from "@/config/env";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = envPublik.NEXT_PUBLIC_SITE_URL;
  const kini = new Date();
  return [
    { url: `${base}/`, lastModified: kini, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/fitur`, lastModified: kini, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/solusi`, lastModified: kini, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/tentang`, lastModified: kini, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/pricing`, lastModified: kini, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/login`, lastModified: kini, changeFrequency: "yearly", priority: 0.5 },
    { url: `${base}/register`, lastModified: kini, changeFrequency: "yearly", priority: 0.6 },
  ];
}
