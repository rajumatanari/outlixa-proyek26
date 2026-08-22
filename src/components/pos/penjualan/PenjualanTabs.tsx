"use client";

import { useState } from "react";
import KasirPOS from "./KasirPOS";
import RiwayatTransaksi from "@/components/pos/transaksi/RiwayatTransaksi";

interface PenjualanTabsProps {
  namaToko: string;
  kasir: string;
  bolehHapus: boolean;
}

/** Tab Kasir / Riwayat halaman penjualan. */
export default function PenjualanTabs({ namaToko, kasir, bolehHapus }: PenjualanTabsProps) {
  const [tab, setTab] = useState<"kasir" | "riwayat">("kasir");

  return (
    <div className="space-y-5">
      <div className="flex gap-2">
        {[
          { id: "kasir" as const, label: "Kasir", ikon: "fa-cash-register" },
          { id: "riwayat" as const, label: "Riwayat", ikon: "fa-clock-rotate-left" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`cursor-pointer rounded-xl px-5 py-2.5 text-sm font-semibold transition ${
              tab === t.id
                ? "bg-primary text-white shadow-lg shadow-primary/30"
                : "border border-black/10 bg-white/60 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
            }`}
          >
            <i className={`fa-solid ${t.ikon} mr-2`} aria-hidden="true" />
            {t.label}
          </button>
        ))}
      </div>

      {tab === "kasir" ? (
        <KasirPOS namaToko={namaToko} kasir={kasir} />
      ) : (
        <RiwayatTransaksi
          apiPath="/api/penjualan"
          kodeField="kdTansaksiJual"
          judul="Penjualan"
          bolehHapus={bolehHapus}
        />
      )}
    </div>
  );
}
