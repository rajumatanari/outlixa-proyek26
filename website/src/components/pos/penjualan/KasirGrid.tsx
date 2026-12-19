"use client";

import { useMemo, useState } from "react";
import GlassCard from "@/components/ui/GlassCard";
import { hargaSetelahDiskon, rupiah, type BarangKasir } from "@/lib/types/transaksi";

interface KasirGridProps {
  barang: BarangKasir[] | null;
  onPilih: (b: BarangKasir) => void;
}

/** Grid pencarian & pemilihan barang di kasir. */
export default function KasirGrid({ barang, onPilih }: KasirGridProps) {
  const [cari, setCari] = useState("");
  const hasil = useMemo(() => {
    if (!barang) return null;
    const q = cari.trim().toLowerCase();
    if (!q) return barang.slice(0, 24);
    return barang
      .filter((b) => b.namaBarang.toLowerCase().includes(q) || b.kdBarang.toLowerCase().includes(q))
      .slice(0, 24);
  }, [barang, cari]);
  if (!barang) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-36 animate-pulse rounded-3xl bg-surface-muted dark:bg-white/10" />
        ))}
      </div>
    );
  }
  return (
    <div className="space-y-3">
      <div className="relative">
        <i
          className="fa-solid fa-magnifying-glass pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint"
          aria-hidden="true"
        />
        <input
          type="search"
          value={cari}
          onChange={(e) => setCari(e.target.value)}
          placeholder="Cari nama atau kode barang…"
          aria-label="Cari barang"
          className="w-full rounded-[14px] border border-line bg-surface py-3 pl-11 pr-4 text-sm text-ink shadow-soft placeholder:text-ink-faint focus:border-pv-ink focus:outline-none focus:ring-2 focus:ring-pv-lime/70 dark:border-line-dark dark:bg-surface-dark dark:text-slate-100 dark:focus:border-pv-lime"
        />
      </div>
      {hasil && hasil.length === 0 ? (
        <EmptyMini />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {hasil?.map((b) => (
            <button
              key={b.id}
              type="button"
              disabled={b.stok === 0}
              onClick={() => onPilih(b)}
              className="group cursor-pointer text-left transition enabled:hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <GlassCard hover={!b.stok} className="h-full p-3">
                {b.fotoUrl ? (
                  <img
                    src={b.fotoUrl}
                    alt=""
                    width={80}
                    height={80}
                    className="mb-2 h-20 w-full rounded-lg object-cover"
                  />
                ) : (
                  <span className="mb-2 flex h-20 w-full items-center justify-center rounded-xl bg-pv-mist text-ink-faint dark:bg-surface-muted/40">
                    <i className="fa-solid fa-box text-xl" aria-hidden="true" />
                  </span>
                )}
                <p className="line-clamp-1 text-sm font-semibold">{b.namaBarang}</p>
                <HargaKasir barang={b} />
                <p className={`text-[11px] ${b.stok === 0 ? "text-destructive" : "text-ink-faint"}`}>
                  Stok {b.stok}
                  {b.satuan ? ` ${b.satuan}` : ""}
                </p>
              </GlassCard>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function HargaKasir({ barang }: { barang: BarangKasir }) {
  const harga = parseFloat(barang.hargaJual || "0");
  const disc = barang.potongan ?? 0;
  return (
    <>
      <p className="flex items-center gap-1.5 font-data text-xs font-semibold text-pv-ink dark:text-pv-lime">
        {rupiah(hargaSetelahDiskon(harga, disc))}
        {disc > 0 && (
          <span className="rounded bg-pv-lime/40 px-1 text-[10px] font-semibold text-pv-ink dark:bg-pv-lime/15 dark:text-pv-lime">
            −{disc}%
          </span>
        )}
      </p>
      {disc > 0 && (
        <p className="font-data text-[11px] text-ink-faint line-through">{rupiah(harga)}</p>
      )}
    </>
  );
}

function EmptyMini() {
  return (
    <div className="rounded-2xl border border-dashed border-line-strong py-14 text-center text-sm text-ink-faint dark:border-line-dark">
      <i className="fa-solid fa-magnifying-glass-minus mb-3 text-2xl block" aria-hidden="true" />
      Barang tidak ditemukan.
    </div>
  );
}
