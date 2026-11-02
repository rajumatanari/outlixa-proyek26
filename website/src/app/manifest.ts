import type { MetadataRoute } from "next";
import { envPublik } from "@/config/env";

export default function manifest(): MetadataRoute.Manifest {
  const app = envPublik.NEXT_PUBLIC_APP_NAME;
  return {
    name: app,
    short_name: app,
    description: `${app} — Smart Business for Every Outlet. SaaS POS Toko, Cafe, Multi Outlet.`,
    start_url: "/",
    display: "standalone",
    background_color: "#0f172a",
    theme_color: "#6366F1",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
