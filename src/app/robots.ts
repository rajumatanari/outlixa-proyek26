import type { MetadataRoute } from "next";
import { envPublik } from "@/config/env";

export default function robots(): MetadataRoute.Robots {
  const base = envPublik.NEXT_PUBLIC_SITE_URL;
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/pricing", "/login", "/register"],
        disallow: ["/pos", "/platform", "/billing", "/api"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
