"use client";

import { useState } from "react";
import KasirPOS from "./KasirPOS";
import RiwayatTransaksi from "@/components/pos/transaksi/RiwayatTransaksi";

interface PenjualanTabsProps {
  namaToko: string;
  kasir: string;
  bolehHapus: boolean;
  tabAwal?: "kasir" | "riwayat";
}

/** Tab Kasir / Riwayat halaman penjualan. */
export default function PenjualanTabs({
  namaToko,
  kasir,
  bolehHapus,
  tabAwal = "kasir",
}: PenjualanTabsProps) {
  const [tab, setTab] = useState<"kasir" | "riwayat">(tabAwal);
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
            className={`cursor-pointer rounded-[14px] px-5 py-2.5 text-sm font-semibold transition ${
              tab === t.id
                ? "border border-pv-ink/20 bg-pv-lime text-pv-ink shadow-pv-soft"
                : "border border-line bg-surface text-ink-soft hover:bg-pv-mist dark:border-line-dark dark:bg-surface-dark dark:text-slate-300 dark:hover:bg-surface-muted/40"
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
