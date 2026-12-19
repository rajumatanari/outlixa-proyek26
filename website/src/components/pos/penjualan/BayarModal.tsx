"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import GlassButton from "@/components/ui/GlassButton";
import GlassModal from "@/components/ui/GlassModal";
import { RupiahInput, SelectInput } from "@/components/ui/form/Inputs";
import { ambilJson, type ApiSukses } from "@/lib/queries";
import { hitungTotal, rupiah, type KeranjangItem } from "@/lib/types/transaksi";

interface BayarModalProps {
  open: boolean;
  onClose: () => void;
  items: KeranjangItem[];
  onSukses: (hasil: { kode: string; subTotal: number; kembalian: number; metode: string }) => void;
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
  const total = items.reduce((a, it) => a + hitungTotal(it), 0);
  const kembalian = uang - total;
  const bayarMutasi = useMutation({
    mutationFn: () =>
      ambilJson<ApiSukses<{ kode: string; subTotal: number; kembalian: number }>>(
        "/api/penjualan",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: items.map((it) => ({ idBarang: it.idBarang, qty: it.qty, disc: it.disc })),
            yangDibayar: metode === "TUNAI" ? uang : total,
            jenisPembayaran: metode,
          }),
        },
        "Gagal menyimpan transaksi"
      ),
    onSuccess: (json) => {
      onSukses({
        kode: json.data.kode,
        subTotal: json.data.subTotal,
        kembalian: json.data.kembalian,
        metode,
      });
      setUang(0);
      setMetode("TUNAI");
    },
    onError: (e) => {
      import("@/components/ui/swal").then(({ toastError }) => toastError(e.message));
    },
  });
  function bayar() {
    if (metode === "TUNAI" && uang < total) return;
    bayarMutasi.mutate();
  }
  // Preset uang cepat
  const presets = [total, 50000, 100000, 150000].filter((v, i, arr) => v > 0 && arr.indexOf(v) === i);
  return (
    <GlassModal open={open} onClose={onClose} title="Pembayaran" size="sm">
      <div className="space-y-4">
        <div className="rounded-2xl border border-pv-ink/10 bg-pv-lime/30 p-4 text-center dark:border-pv-lime/20 dark:bg-pv-lime/10">
          <p className="text-xs text-ink-soft dark:text-ink-faint">Total Belanja</p>
          <p className="font-heading text-3xl font-semibold text-ink dark:text-pv-lime">{rupiah(total)}</p>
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
                <RupiahInput id="uang" label="Uang Dibayar" value={uang} onChange={setUang} />
                <div className="flex flex-wrap gap-2">
                  {presets.map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setUang(v)}
                      className="cursor-pointer rounded-lg border border-line bg-surface px-3 py-1.5 font-data text-xs hover:bg-pv-lime/40 dark:border-line-dark dark:bg-surface-dark dark:hover:bg-pv-lime/20"
                    >
                      {rupiah(v)}
                    </button>
                  ))}
                </div>
                <div
                  className={`rounded-2xl px-4 py-3 text-center ${kembalian >= 0 ? "bg-pv-lime/30 dark:bg-pv-lime/10" : "bg-red-100 dark:bg-red-500/10"}`}
                >
                  <p className="text-xs text-ink-soft dark:text-ink-faint">
                    {kembalian >= 0 ? "Kembalian" : "Kurang"}
                  </p>
                  <p
                    className={`font-heading text-2xl font-semibold ${kembalian >= 0 ? "text-ink dark:text-pv-lime" : "text-destructive"}`}
                  >
                    {rupiah(Math.abs(kembalian))}
                  </p>
                </div>
              </>
            )}
            {metode !== "TUNAI" && (
              <div className="rounded-2xl px-4 py-3 text-center border border-line bg-surface dark:border-line-dark dark:bg-surface-dark">
                <p className="text-xs text-ink-soft dark:text-ink-faint">Metode non-tunai</p>
                <p className="font-heading text-2xl font-semibold text-ink dark:text-white">
                  Tidak perlu uang tunai
                </p>
              </div>
            )}
        <GlassButton
          ikon="fa-solid fa-check"
          onClick={bayar}
          disabled={bayarMutasi.isPending || (metode === "TUNAI" && uang < total)}
          varian={metode === "TUNAI" && uang < total ? "ghost" : "success"}
          className="w-full"
        >
          {bayarMutasi.isPending ? "Menyimpan…" : "Selesaikan Transaksi"}
        </GlassButton>
      </div>
    </GlassModal>
  );
}
