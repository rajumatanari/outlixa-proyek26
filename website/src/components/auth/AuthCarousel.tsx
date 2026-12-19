"use client";

import { useEffect, useRef, useState } from "react";
import { PvFeatureArt, PvHeroArt, PvSolutionArt } from "@/components/marketing/positivus/PvIllustrations";

const SLIDES = [
  {
    Art: PvHeroArt,
    judul: (
      <>
        Buka toko, <span className="pv-highlight whitespace-nowrap">tanpa ribet</span>.
      </>
    ),
    sub: "Daftar sekali, lalu kelola kasir, stok, dan laporan dalam satu tempat.",
  },
  {
    Art: PvFeatureArt,
    judul: (
      <>
        Semua modul, <span className="pv-highlight whitespace-nowrap">satu alur</span>.
      </>
    ),
    sub: "Kasir, stok, pembelian, dan laporan tersambung otomatis.",
  },
  {
    Art: PvSolutionArt,
    judul: (
      <>
        Akses tim <span className="pv-highlight whitespace-nowrap">yang rapi</span>.
      </>
    ),
    sub: "Atur peran pemilik, admin, dan kasir dengan hak akses yang jelas.",
  },
];

/** Sorotan beranda pada halaman daftar, berganti otomatis tiap 3 detik. */
export default function AuthCarousel() {
  const [index, setIndex] = useState(0);
  const [keluarIndex, setKeluarIndex] = useState<number | null>(null);
  const prevIndex = useRef(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setIndex((i) => (i + 1) % SLIDES.length);
    }, 3000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (prevIndex.current === index) return;
    const dari = prevIndex.current;
    prevIndex.current = index;
    setKeluarIndex(dari);
    const t = window.setTimeout(() => setKeluarIndex(null), 800);
    return () => window.clearTimeout(t);
  }, [index]);

  const aktif = SLIDES[index];

  return (
    <div
      className="relative z-10 flex flex-1 flex-col"
      role="region"
      aria-roledescription="carousel"
      aria-label="Sorotan STRONEX"
    >
      <div className="flex flex-1 items-center justify-center py-4 sm:py-6 lg:py-1">
        <div className="grid w-full max-w-[280px] sm:max-w-[360px] lg:max-w-[440px]">
          {SLIDES.map((s, i) => {
            const Art = s.Art;
            const aktifSlide = i === index;
            const keluar = !aktifSlide && (i === prevIndex.current || i === keluarIndex);
            return (
              <div
                key={s.sub}
                aria-hidden={!aktifSlide}
                className={
                  "fade-slide col-start-1 row-start-1 " +
                  (aktifSlide ? "opacity-100" : "pointer-events-none opacity-0")
                }
                style={{
                  transform: `translate3d(${aktifSlide ? 0 : keluar ? -14 : 14}px, 0, 0)`,
                }}
              >
                <Art />
              </div>
            );
          })}
        </div>
      </div>

      <div className="relative z-10 max-w-md pb-2 lg:pb-0">
        <div className="min-h-[7.5rem] sm:min-h-[9rem]">
          <div key={index} className="auth-carousel-copy">
            <h2 className="font-heading text-[1.6rem] font-semibold leading-[1.1] tracking-tight text-ink dark:text-white sm:text-[2.15rem] sm:leading-[1.08] xl:text-[2.5rem]">
              {aktif.judul}
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-soft dark:text-slate-400">
              {aktif.sub}
            </p>
          </div>
        </div>
        <div className="mt-5 flex h-9 items-center gap-2 sm:mt-6 lg:mt-4">
          {SLIDES.map((s, i) => (
            <button
              key={s.sub}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Tampilkan sorotan ${i + 1}`}
              aria-current={i === index ? "true" : undefined}
              className="flex h-6 cursor-pointer items-center rounded-full transition-opacity hover:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pv-ink/40 dark:focus-visible:ring-pv-lime/60"
            >
              <span
                className={
                  i === index
                    ? "block h-1.5 w-6 rounded-full bg-pv-ink transition-all duration-300 dark:bg-pv-lime"
                    : "block h-1.5 w-1.5 rounded-full bg-pv-ink/20 transition-all duration-300 dark:bg-white/20"
                }
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
