import type { MetadataRoute } from "next";
import { envPublik } from "@/config/env";

export default function manifest(): MetadataRoute.Manifest {
  const app = envPublik.NEXT_PUBLIC_APP_NAME;
  return {
    name: app,
    short_name: app,
    description: `${app} — One Platform. Every Transaction. POS & manajemen bisnis untuk toko, kafe, dan multi-outlet.`,
    start_url: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#191A23",
    icons: [
      {
        src: "/icon.png",
        sizes: "600x600",
        type: "image/png",
      },
    ],
  };
}
