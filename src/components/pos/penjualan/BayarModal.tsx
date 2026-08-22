"use client";

import { useState } from "react";
import GlassButton from "@/components/ui/GlassButton";
import GlassModal from "@/components/ui/GlassModal";
import { SelectInput, TextInput } from "@/components/ui/form/Inputs";
import { hitungTotal, rupiah, type KeranjangItem } from "@/lib/types/transaksi";

interface BayarModalProps {
  open: boolean;
  onClose: () => void;
  items: KeranjangItem[];
  onSukses: (hasil: { kode: string; subTotal: number; kembalian: number }) => void;
}

const METODE = [
  { value: "TUNAI", label: "Tunai" },
  { value: "QRIS", label: "QRIS" },
  { value: "TRANSFER", label: "Transfer" },
  { value: "DEBIT", label: "Debit" },
];

/** Modal pembayaran kasir: uang dibayar, kembalian live, jenis bayar. */
export default function BayarModal({ open, onClose, items, onSukses }: BayarModalProps) {
  const [uang, setUang] = useState<number>(0);
  const [metode, setMetode] = useState("TUNAI");
  const [loading, setLoading] = useState(false);

  const total = items.reduce((a, it) => a + hitungTotal(it), 0);
  const kembalian = uang - total;

  async function bayar() {
    if (metode === "TUNAI" && uang < total) return;
    setLoading(true);
    try {
      const res = await fetch("/api/penjualan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((it) => ({ idBarang: it.idBarang, qty: it.qty, disc: it.disc })),
          yangDibayar: metode === "TUNAI" ? uang : total,
          jenisPembayaran: metode,
        }),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.pesan);
      onSukses({ kode: json.data.kode, subTotal: json.data.subTotal, kembalian: json.data.kembalian });
      setUang(0);
      setMetode("TUNAI");
    } catch (e) {
      import("@/components/ui/swal").then(({ toastError }) =>
        toastError(e instanceof Error ? e.message : "Gagal menyimpan transaksi"),
      );
    } finally {
      setLoading(false);
    }
  }

  // Preset uang cepat
  const presets = [total, 50000, 100000, 150000].filter((v, i, arr) => v > 0 && arr.indexOf(v) === i);

  return (
    <GlassModal open={open} onClose={onClose} title="Pembayaran" size="sm">
      <div className="space-y-4">
        <div className="rounded-xl bg-primary/10 p-4 text-center">
          <p className="text-xs text-slate-500 dark:text-slate-400">Total Belanja</p>
          <p className="font-heading text-3xl font-bold text-primary">{rupiah(total)}</p>
        </div>

        <SelectInput
          id="metode"
          label="Jenis Pembayaran"
          options={METODE}
          value={metode}
          onChange={(e) => setMetode(e.target.value)}
        />

        {metode === "TUNAI" && (
          <>
            <TextInput
              id="uang"
              type="number"
              min={0}
              label="Uang Dibayar"
              value={uang || ""}
              onChange={(e) => setUang(Number(e.target.value) || 0)}
            />
            <div className="flex flex-wrap gap-2">
              {presets.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setUang(v)}
                  className="cursor-pointer rounded-lg border border-black/10 bg-white/60 px-3 py-1.5 font-data text-xs hover:bg-white dark:border-white/10 dark:bg-white/5"
                >
                  {rupiah(v)}
                </button>
              ))}
            </div>
            <div className={`rounded-xl px-4 py-3 text-center ${kembalian >= 0 ? "bg-accent/10" : "bg-red-100 dark:bg-red-500/10"}`}>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {kembalian >= 0 ? "Kembalian" : "Kurang"}
              </p>
              <p className={`font-heading text-2xl font-bold ${kembalian >= 0 ? "text-accent" : "text-destructive"}`}>
                {rupiah(Math.abs(kembalian))}
              </p>
            </div>
          </>
        )}

        <GlassButton
          ikon="fa-solid fa-check"
          onClick={bayar}
          disabled={loading || (metode === "TUNAI" && uang < total)}
          varian={metode === "TUNAI" && uang < total ? "ghost" : "success"}
          className="w-full"
        >
          {loading ? "Menyimpan…" : "Selesaikan Transaksi"}
        </GlassButton>
      </div>
    </GlassModal>
  );
}
