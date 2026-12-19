"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import StronexLogo from "@/components/brand/StronexLogo";
import ThemeToggle from "@/components/ui/ThemeToggle";

const TAUTAN = [
  { label: "Beranda", href: "/" },
  { label: "Fitur", href: "/fitur" },
  { label: "Solusi", href: "/solusi" },
  { label: "Harga", href: "/pricing" },
  { label: "Tentang", href: "/tentang" },
];

/** Navbar pil mengambang untuk halaman publik STRONEX. */
export default function FloatingNavbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [compact, setCompact] = useState(false);
  const [buka, setBuka] = useState(false);

  useEffect(() => {
    let posisiSebelumnya = window.scrollY;
    let arahTerakhir = 0;
    let jarakArah = 0;

    const onScroll = () => {
      const posisi = window.scrollY;
      setScrolled(posisi > 8);

      if (posisi <= 24) {
        arahTerakhir = 0;
        jarakArah = 0;
        posisiSebelumnya = posisi;
        setCompact(false);
        return;
      }

      const selisih = posisi - posisiSebelumnya;
      if (Math.abs(selisih) < 1) return;

      const arah = Math.sign(selisih);
      if (arah !== arahTerakhir) {
        arahTerakhir = arah;
        jarakArah = 0;
      }
      jarakArah += Math.abs(selisih);
      posisiSebelumnya = posisi;

      if (jarakArah >= 8) {
        setCompact(arah > 0);
        jarakArah = 0;
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setBuka(false);
  }, [pathname]);

  useEffect(() => {
    if (!buka) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBuka(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [buka]);

  return (
    <header
      className={`fixed inset-x-0 z-50 px-3 transition-[top] duration-300 ease-out ${
        compact ? "top-2 sm:top-3" : "top-3 sm:top-4"
      }`}
    >
      <div
        className={`mx-auto flex items-center justify-between rounded-full border transition-all duration-300 ease-out ${
          compact ? "max-w-4xl gap-2 px-2.5 py-1" : "max-w-5xl gap-3 px-3 py-2"
        } ${
          scrolled
            ? "border-line bg-surface/90 shadow-card backdrop-blur-xl dark:border-line-dark dark:bg-surface-dark/85"
            : "border-line/70 bg-surface/70 shadow-soft backdrop-blur-md dark:border-line-dark/70 dark:bg-surface-dark/60"
        }`}
      >
        <StronexLogo href="/" size="sm" className="pl-1" />

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Navigasi utama">
          {TAUTAN.map((t) => {
            const aktif = t.href === "/" ? pathname === "/" : pathname === t.href;
            return (
              <Link
                key={t.href}
                href={t.href}
                aria-current={aktif ? "page" : undefined}
                className={`rounded-full px-3.5 text-sm font-medium transition-all duration-300 ${compact ? "py-1.5" : "py-2"} ${
                  aktif
                    ? "bg-primary-soft text-primary dark:bg-primary/15 dark:text-primary-light"
                    : "text-ink-soft hover:bg-slate-100 hover:text-ink dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
                }`}
              >
                {t.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <ThemeToggle className="hidden sm:flex" />
          <Link
            href="/login"
            className={`hidden rounded-full px-3.5 text-sm font-semibold text-ink transition-all duration-300 hover:bg-slate-100 sm:inline-flex dark:text-slate-200 dark:hover:bg-white/10 ${compact ? "py-1.5" : "py-2"}`}
          >
            Masuk
          </Link>
          <Link
            href="/register"
            className={`inline-flex items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-white shadow-sm transition-all duration-300 hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 ${compact ? "py-2" : "py-2.5"}`}
          >
            Mulai Gratis
          </Link>
          <button
            type="button"
            onClick={() => setBuka((v) => !v)}
            aria-label={buka ? "Tutup menu" : "Buka menu"}
            aria-expanded={buka}
            aria-controls="marketing-menu-mobile"
            className={`flex cursor-pointer items-center justify-center rounded-full border border-line bg-surface text-ink transition-all duration-300 hover:text-primary lg:hidden dark:border-line-dark dark:bg-surface-dark dark:text-slate-200 ${compact ? "h-9 w-9" : "h-10 w-10"}`}
          >
            <i className={buka ? "fa-solid fa-xmark" : "fa-solid fa-bars"} aria-hidden="true" />
          </button>
        </div>
      </div>

      {buka && (
        <div className="mx-auto mt-2 max-w-5xl lg:hidden">
          <div className="animate__animated animate__fadeInDown animate__faster rounded-3xl border border-line bg-surface p-3 shadow-lift dark:border-line-dark dark:bg-surface-dark">
            <nav className="flex flex-col" aria-label="Navigasi seluler">
              {TAUTAN.map((t) => {
                const aktif = t.href === "/" ? pathname === "/" : pathname === t.href;
                return (
                  <Link
                    key={t.href}
                    href={t.href}
                    onClick={() => setBuka(false)}
                    aria-current={aktif ? "page" : undefined}
                    className={`rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      aktif
                        ? "bg-primary-soft text-primary dark:bg-primary/15 dark:text-primary-light"
                        : "text-ink-soft hover:bg-primary-soft hover:text-primary dark:text-slate-300 dark:hover:bg-white/10"
                    }`}
                  >
                    {t.label}
                  </Link>
                );
              })}
            </nav>
            <div className="mt-2 flex items-center gap-2 border-t border-line pt-3 dark:border-line-dark">
              <ThemeToggle />
              <Link
                href="/login"
                onClick={() => setBuka(false)}
                className="flex-1 rounded-xl border border-line px-4 py-2.5 text-center text-sm font-semibold text-ink dark:border-line-dark dark:text-slate-200"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                onClick={() => setBuka(false)}
                className="flex-1 rounded-xl bg-primary px-4 py-2.5 text-center text-sm font-semibold text-white"
              >
                Mulai Gratis
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
