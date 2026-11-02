"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import GlassCard from "@/components/ui/GlassCard";
import type { BarangKasir } from "@/lib/types/transaksi";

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
      .filter(
        (b) =>
          b.namaBarang.toLowerCase().includes(q) ||
          b.kdBarang.toLowerCase().includes(q),
      )
      .slice(0, 24);
  }, [barang, cari]);

  if (!barang) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-36 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-white/10" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="relative">
        <i className="fa-solid fa-magnifying-glass pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
        <input
          type="search"
          value={cari}
          onChange={(e) => setCari(e.target.value)}
          placeholder="Cari nama atau kode barang…"
          aria-label="Cari barang"
          className="w-full rounded-xl border border-slate-300/70 bg-white/70 py-3 pl-11 pr-4 text-sm backdrop-blur-xl focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 dark:border-white/15 dark:bg-white/5 dark:text-slate-100"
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
                  <Image
                    src={b.fotoUrl}
                    alt=""
                    width={80}
                    height={80}
                    className="mb-2 h-20 w-full rounded-lg object-cover"
                  />
                ) : (
                  <span className="mb-2 flex h-20 w-full items-center justify-center rounded-lg bg-black/5 text-slate-300 dark:bg-white/5">
                    <i className="fa-solid fa-box text-xl" aria-hidden="true" />
                  </span>
                )}
                <p className="line-clamp-1 text-sm font-semibold">{b.namaBarang}</p>
                <p className="font-data text-xs font-semibold text-primary">
                  {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(parseFloat(b.hargaJual || "0"))}
                </p>
                <p className={`text-[11px] ${b.stok === 0 ? "text-destructive" : "text-slate-400"}`}>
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

function EmptyMini() {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 py-14 text-center text-sm text-slate-400 dark:border-white/10">
      <i className="fa-solid fa-magnifying-glass-minus mb-3 text-2xl block" aria-hidden="true" />
      Barang tidak ditemukan.
    </div>
  );
}
