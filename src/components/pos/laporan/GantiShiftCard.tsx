"use client";

import { useState } from "react";
import moment from "moment-timezone";
import GlassButton from "@/components/ui/GlassButton";
import GlassModal from "@/components/ui/GlassModal";
import QrCode from "@/components/ui/QrCode";
import { toastError, toastSuccess } from "@/components/ui/swal";
import { rupiah } from "@/lib/types/transaksi";

interface GantiShiftCardProps {
  kasir: string;
  namaToko: string;
}

interface RingkasanHari {
  ringkasan: { harian: number };
}

/** Tombol & struk Ganti Shift — tercatat ke historiprint_gantishift (Fase 5.4). */
export default function GantiShiftCard({ kasir, namaToko }: GantiShiftCardProps) {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<{
    kode: string;
    total: number;
    tgl: string;
  } | null>(null);

  async function cetakGantiShift() {
    try {
      // Ringkasan penjualan hari ini
      const resLap = await fetch("/api/laporan/penjualan");
      const jsonLap = await resLap.json();
      if (!jsonLap.ok) throw new Error("Gagal memuat ringkasan");
      const total: number = jsonLap.data.ringkasan.harian;

      // Catat histori ganti shift
      const res = await fetch("/api/laporan/histori-print", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jenis: "gantishift" }),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.pesan ?? "Gagal mencatat ganti shift");

      setData({ kode: json.data.kode, total, tgl: moment.tz("Asia/Jakarta").format("DD/MM/YYYY HH:mm") });
      setOpen(true);
    } catch (e) {
      toastError(e instanceof Error ? e.message : "Gagal memproses ganti shift");
    }
  }

  return (
    <>
      <GlassButton varian="ghost" ikon="fa-solid fa-right-left" onClick={cetakGantiShift}>
        Ganti Shift
      </GlassButton>

      <GlassModal open={open} onClose={() => setOpen(false)} title="Struk Ganti Shift" size="sm">
        {data && (
          <div className="space-y-4">
            <div className="print-area mx-auto w-full max-w-72 bg-white p-5 font-data text-[11px] leading-relaxed text-black shadow-inner">
              <div className="text-center">
                <p className="font-bold uppercase">{namaToko}</p>
                <p>STRUK GANTI SHIFT</p>
                <p className="my-2 border-t border-dashed border-black/40" />
              </div>
              <p>No : {data.kode}</p>
              <p>Tgl : {data.tgl}</p>
              <p>Kasir : {kasir}</p>
              <p className="my-2 border-t border-dashed border-black/40" />
              <div className="flex justify-between font-bold">
                <span>TOTAL PENJUALAN HARI INI</span>
              </div>
              <div className="flex justify-between">
                <span>{rupiah(data.total)}</span>
              </div>
              <div className="mt-3 flex items-center gap-3 border-t border-dashed border-black/40 pt-3">
                <QrCode
                  value={`SHIFT-MEDIASOFT|${namaToko}|NO:${data.kode}|KASIR:${kasir}|TOTAL:${data.total}|CETAK:${data.tgl}`}
                  size={72}
                  ariaLabel="QR verifikasi ganti shift"
                />
                <p>Scan untuk verifikasi. Terima kasih atas kerjanya!</p>
              </div>
            </div>

            <div className="flex justify-end gap-2 no-print">
              <GlassButton varian="ghost" onClick={() => setOpen(false)}>
                Tutup
              </GlassButton>
              <GlassButton
                ikon="fa-solid fa-print"
                onClick={() => {
                  window.print();
                  toastSuccess("Histori ganti shift tercatat");
                }}
              >
                Cetak
              </GlassButton>
            </div>
          </div>
        )}
      </GlassModal>
    </>
  );
}
