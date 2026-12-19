"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

const TAUTAN = [
  { label: "Beranda", href: "/" },
  { label: "Fitur", href: "/fitur" },
  { label: "Solusi", href: "/solusi" },
  { label: "Alur", href: "/alur" },
  { label: "Harga", href: "/pricing" },
  { label: "Kontak", href: "/kontak" },
];

/** Header landing Positivus: sederhana, putih, dengan CTA outline. */
export default function PvNav() {
  const pathname = usePathname();
  const [buka, setBuka] = useState(false);
  const tautan = TAUTAN.map((t) => ({
    ...t,
    aktif: pathname === t.href,
  }));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBuka(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-pv-ink/10 bg-white/95 font-pv backdrop-blur-md">
      <div className="pv-container flex items-center justify-between gap-4 py-4">
        <Link href="/" className="inline-flex shrink-0 items-center" aria-label="STRONEX - beranda">
          <Image
            src="/assets/logo/stronex-horizontal.png"
            alt="STRONEX"
            width={600}
            height={200}
            className="h-12 w-auto object-contain sm:h-14"
          />
        </Link>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Navigasi utama">
          {tautan.map((t) => (
            <Link
              key={t.label}
              href={t.href}
              data-active={t.aktif}
              aria-current={t.aktif ? "page" : undefined}
              className="pv-underline py-1 text-[16px] leading-none text-pv-ink transition-colors hover:text-pv-ink"
            >
              {t.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/login"
            className="hidden rounded-[14px] px-4 py-3 text-[15px] font-medium text-pv-ink transition-colors hover:bg-pv-mist sm:inline-flex"
          >
            Masuk
          </Link>
          <Link
            href="/register"
            className="hidden items-center justify-center rounded-[14px] border border-pv-ink px-6 py-3 text-[16px] font-medium text-pv-ink transition-colors hover:bg-pv-ink hover:text-white sm:inline-flex"
          >
            Coba gratis
          </Link>
          <button
            type="button"
            onClick={() => setBuka((v) => !v)}
            aria-label={buka ? "Tutup menu" : "Buka menu"}
            aria-expanded={buka}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-[14px] border border-pv-ink text-pv-ink lg:hidden"
          >
            <i className={buka ? "fa-solid fa-xmark" : "fa-solid fa-bars"} aria-hidden="true" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {buka && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-pv-ink/10 bg-white lg:hidden"
          >
            <div className="pv-container flex flex-col gap-1 py-4">
              {tautan.map((t) => (
                <Link
                  key={t.label}
                  href={t.href}
                  onClick={() => setBuka(false)}
                  aria-current={t.aktif ? "page" : undefined}
                  className={`rounded-xl px-3 py-3 text-base font-medium hover:bg-pv-mist ${
                    t.aktif ? "bg-pv-mist text-pv-ink" : "text-pv-ink"
                  }`}
                >
                  {t.label}
                </Link>
              ))}
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setBuka(false)}
                  className="rounded-[14px] border border-pv-ink px-4 py-3 text-center text-sm font-medium"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  onClick={() => setBuka(false)}
                  className="rounded-[14px] bg-pv-ink px-4 py-3 text-center text-sm font-medium text-white"
                >
                  Coba gratis
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
