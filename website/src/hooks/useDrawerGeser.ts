"use client";

import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";

interface OpsiDrawerGeser {
  aktif: boolean;
  terbuka: boolean;
  onBuka: () => void;
  onTutup: () => void;
}

interface SesiGeser {
  pointerId: number;
  mulaiX: number;
  mulaiY: number;
  mulaiPosisi: number;
  lebar: number;
  xTerakhir: number;
  waktuTerakhir: number;
  kecepatan: number;
  mulaiGeser: boolean;
}

interface PosisiGeser {
  x: number;
  lebar: number;
}

const AMBANG_GESER = 8;
const KECEPATAN_MINIMUM = 0.3;

/**
 * Gestur navigation drawer ala Android: tarik dari tepi kiri untuk membuka,
 * geser ke kiri untuk menutup. Posisi drawer mengikuti jari selama drag.
 */
export function useDrawerGeser({ aktif, terbuka, onBuka, onTutup }: OpsiDrawerGeser) {
  const drawerRef = useRef<HTMLElement | null>(null);
  const sesiRef = useRef<SesiGeser | null>(null);
  const pembersihRef = useRef<(() => void) | null>(null);
  const blokirKlikRef = useRef(false);
  const timerKlikRef = useRef<number | null>(null);
  const [posisi, setPosisi] = useState<PosisiGeser | null>(null);

  useEffect(() => {
    return () => {
      pembersihRef.current?.();
      if (timerKlikRef.current !== null) window.clearTimeout(timerKlikRef.current);
    };
  }, []);

  function mulai(e: PointerEvent, mode: "buka" | "tutup") {
    if (!aktif || sesiRef.current) return;
    if (mode === "buka" && terbuka) return;
    if (mode === "tutup" && !terbuka) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;

    const lebar = drawerRef.current?.offsetWidth ?? 288;
    const mulaiPosisi = terbuka ? 0 : -lebar;
    const sekarang = performance.now();
    const sesi: SesiGeser = {
      pointerId: e.pointerId,
      mulaiX: e.clientX,
      mulaiY: e.clientY,
      mulaiPosisi,
      lebar,
      xTerakhir: e.clientX,
      waktuTerakhir: sekarang,
      kecepatan: 0,
      mulaiGeser: false,
    };
    sesiRef.current = sesi;

    function hentikan() {
      window.removeEventListener("pointermove", gerak);
      window.removeEventListener("pointerup", lepas);
      window.removeEventListener("pointercancel", batal);
      sesiRef.current = null;
      pembersihRef.current = null;
      setPosisi(null);
    }

    function gerak(ev: globalThis.PointerEvent) {
      if (ev.pointerId !== sesi.pointerId) return;
      const dx = ev.clientX - sesi.mulaiX;
      const dy = ev.clientY - sesi.mulaiY;

      if (!sesi.mulaiGeser) {
        if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 6) {
          hentikan();
          return;
        }
        if (Math.abs(dx) < AMBANG_GESER) return;
        if (mode === "buka" ? dx <= 0 : dx >= 0) {
          hentikan();
          return;
        }
        sesi.mulaiGeser = true;
        blokirKlikRef.current = true;
        if (timerKlikRef.current !== null) {
          window.clearTimeout(timerKlikRef.current);
          timerKlikRef.current = null;
        }
      }

      ev.preventDefault();
      const waktu = performance.now();
      const dt = Math.max(1, waktu - sesi.waktuTerakhir);
      sesi.kecepatan = (ev.clientX - sesi.xTerakhir) / dt;
      sesi.xTerakhir = ev.clientX;
      sesi.waktuTerakhir = waktu;
      const x = Math.min(0, Math.max(-sesi.lebar, sesi.mulaiPosisi + dx));
      setPosisi({ x, lebar: sesi.lebar });
    }

    function lepas(ev: globalThis.PointerEvent) {
      if (ev.pointerId !== sesi.pointerId) return;
      if (!sesi.mulaiGeser) {
        hentikan();
        return;
      }
      const sekarangLepas = performance.now();
      const kecepatan = sekarangLepas - sesi.waktuTerakhir > 80 ? 0 : sesi.kecepatan;
      const x = Math.min(0, Math.max(-sesi.lebar, sesi.mulaiPosisi + (ev.clientX - sesi.mulaiX)));
      const buka = kecepatan > KECEPATAN_MINIMUM || (kecepatan >= -KECEPATAN_MINIMUM && x > -sesi.lebar / 2);
      hentikan();
      if (buka) onBuka();
      else onTutup();
      timerKlikRef.current = window.setTimeout(() => {
        blokirKlikRef.current = false;
        timerKlikRef.current = null;
      }, 150);
    }

    function batal(ev: globalThis.PointerEvent) {
      if (ev.pointerId !== sesi.pointerId) return;
      hentikan();
      if (sesi.mulaiGeser) {
        timerKlikRef.current = window.setTimeout(() => {
          blokirKlikRef.current = false;
          timerKlikRef.current = null;
        }, 150);
      }
    }

    window.addEventListener("pointermove", gerak, { passive: false });
    window.addEventListener("pointerup", lepas);
    window.addEventListener("pointercancel", batal);
    pembersihRef.current = hentikan;
  }

  function blokirKlik(e: MouseEvent) {
    if (!blokirKlikRef.current) return;
    blokirKlikRef.current = false;
    e.preventDefault();
    e.stopPropagation();
  }

  return {
    drawerRef,
    dragging: posisi !== null,
    drawerStyle: posisi
      ? { transform: `translate3d(${posisi.x}px, 0, 0)` }
      : undefined,
    overlayStyle: posisi ? { opacity: (posisi.x + posisi.lebar) / posisi.lebar } : undefined,
    mulaiBuka: (e: PointerEvent) => mulai(e, "buka"),
    mulaiTutup: (e: PointerEvent) => mulai(e, "tutup"),
    blokirKlik,
  };
}
