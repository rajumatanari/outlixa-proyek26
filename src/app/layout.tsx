import type { Metadata } from "next";
import { Poppins, Open_Sans, Fira_Code } from "next/font/google";
import Providers from "@/components/Providers";
import { envPublik } from "@/config/env";
import "animate.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "flatpickr/dist/flatpickr.min.css";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-heading",
  display: "swap",
});

const openSans = Open_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

const firaCode = Fira_Code({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-data",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${envPublik.NEXT_PUBLIC_APP_NAME} — Smart Business for Every Outlet`,
    template: `%s · ${envPublik.NEXT_PUBLIC_APP_NAME}`,
  },
  description:
    `${envPublik.NEXT_PUBLIC_APP_NAME}: SaaS POS untuk Toko, Cafe, Multi Outlet. ` +
    "Multi-branch, multi-pengguna, laporan real-time. Mulai gratis dengan trial 14 hari.",
  keywords: [
    "aplikasi kasir",
    "POS online",
    "software toko",
    "point of sale Indonesia",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className={`${poppins.variable} ${openSans.variable} ${firaCode.variable} font-body antialiased`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
