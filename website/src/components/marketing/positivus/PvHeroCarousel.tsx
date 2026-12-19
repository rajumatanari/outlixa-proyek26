"use client";

import { useEffect, useRef, useState } from "react";
import { PvFeatureArt, PvHeroArt, PvSolutionArt } from "./PvIllustrations";

const SLIDES = [PvHeroArt, PvFeatureArt, PvSolutionArt];

/** Ilustrasi hero beranda, berganti otomatis tiap 3 detik tanpa indikator. */
export default function PvHeroCarousel() {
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

  return (
    <div className="grid" role="region" aria-roledescription="carousel" aria-label="Ilustrasi unggulan STRONEX">
      {SLIDES.map((Art, i) => {
        const aktif = i === index;
        const keluar = !aktif && (i === prevIndex.current || i === keluarIndex);
        return (
          <div
            key={i}
            aria-hidden={!aktif}
            className={
              "fade-slide col-start-1 row-start-1 " +
              (aktif ? "opacity-100" : "pointer-events-none opacity-0")
            }
            style={{
              transform: `translate3d(${aktif ? 0 : keluar ? -14 : 14}px, 0, 0)`,
            }}
          >
            <Art />
          </div>
        );
      })}
    </div>
  );
}
