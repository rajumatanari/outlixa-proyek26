import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MediaSoft POS Online",
    short_name: "MediaSoft POS",
    description: "Aplikasi kasir & manajemen toko berbasis web — multi-toko, multi-pengguna.",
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
