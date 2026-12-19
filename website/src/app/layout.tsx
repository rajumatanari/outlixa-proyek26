import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Space_Grotesk } from "next/font/google";
import Providers from "@/components/Providers";
import SmoothScroll from "@/components/SmoothScroll";
import { envPublik } from "@/config/env";
import "lenis/dist/lenis.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "flatpickr/dist/flatpickr.min.css";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-sans",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-data",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(envPublik.NEXT_PUBLIC_SITE_URL),
  applicationName: envPublik.NEXT_PUBLIC_APP_NAME,
  authors: [{ name: "ROOT SQUAD" }],
  creator: "ROOT SQUAD",
  title: {
    default: `${envPublik.NEXT_PUBLIC_APP_NAME}: kasir, stok, dan laporan dalam satu sistem`,
    template: `%s · ${envPublik.NEXT_PUBLIC_APP_NAME}`,
  },
  description:
    `${envPublik.NEXT_PUBLIC_APP_NAME} adalah aplikasi kasir untuk toko, kafe, dan bisnis multi-outlet. ` +
    "Catat penjualan, pantau stok, kelola pembelian, dan baca laporan dari satu dashboard.",
  keywords: [
    "aplikasi kasir",
    "POS online",
    "software toko",
    "point of sale Indonesia",
    "manajemen stok",
    "laporan keuangan toko",
  ],
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: envPublik.NEXT_PUBLIC_APP_NAME,
    title: `${envPublik.NEXT_PUBLIC_APP_NAME}: kasir, stok, dan laporan dalam satu sistem`,
    description:
      "Kasir, stok, pembelian, dan laporan untuk toko dan kafe. Multi-outlet, trial 14 hari, tanpa kartu kredit.",
  },
  twitter: {
    card: "summary_large_image",
    title: `${envPublik.NEXT_PUBLIC_APP_NAME}: kasir, stok, dan laporan dalam satu sistem`,
    description:
      "Kasir, stok, pembelian, dan laporan untuk toko dan kafe. Multi-outlet, trial 14 hari, tanpa kartu kredit.",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#111217" },
  ],
  colorScheme: "light dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className={`${geist.variable} ${geistMono.variable} ${spaceGrotesk.variable} font-body antialiased`}>
        <SmoothScroll>
          <Providers>{children}</Providers>
        </SmoothScroll>
      </body>
    </html>
  );
}
