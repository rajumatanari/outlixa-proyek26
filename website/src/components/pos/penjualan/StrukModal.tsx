"use client";

import GlassButton from "@/components/ui/GlassButton";
import GlassModal from "@/components/ui/GlassModal";
import { formatWib } from "@/lib/format";
import { rupiah } from "@/lib/types/transaksi";

export interface DataStruk {
  kode: string;
  tanggal: string;
  kasir: string;
  items: Array<{ nama: string; qty: number; harga: number; disc: number; total: number }>;
  total: number;
  bayar: number;
  kembalian: number;
  metode: string;
  namaToko: string;
}

interface StrukModalProps {
  open: boolean;
  onClose: () => void;
  data: DataStruk | null;
}

/** Struk preview + cetak (print CSS — plan.md Fase 3.2). */
export default function StrukModal({ open, onClose, data }: StrukModalProps) {
  if (!data) return null;
  return (
    <GlassModal open={open} onClose={onClose} title="Struk Transaksi" size="sm">
      <div className="space-y-4">
        <div
          className="print-area mx-auto w-full max-w-72 rounded-xl bg-white p-5 font-data text-[11px] leading-relaxed text-black shadow-inner"
          role="document"
          aria-label="Pratinjau struk"
        >
          <div className="text-center">
            <p className="font-bold uppercase">{data.namaToko}</p>
            <p>Terima Kasih telah berbelanja</p>
            <p className="border-t border-dashed border-black/40 my-2" />
          </div>
          <p>No : {data.kode}</p>
          <p>Tgl: {formatWib(data.tanggal)}</p>
          <p>Kasir: {data.kasir}</p>
          <p>Bayar: {data.metode}</p>
          <p className="border-b border-dashed border-black/40 my-2" />
          {data.items.map((it) => (
            <div key={it.nama}>
              <p className="truncate font-semibold">{it.nama}</p>
              <div className="flex justify-between">
                <span>
                  {it.qty} x {rupiah(it.harga)}
                  {it.disc > 0 ? ` (-${it.disc}%)` : ""}
                </span>
                <span>{rupiah(it.total)}</span>
              </div>
            </div>
          ))}
          <p className="border-t border-dashed border-black/40 my-2" />
          <div className="flex justify-between font-bold">
            <span>TOTAL</span>
            <span>{rupiah(data.total)}</span>
          </div>
          <div className="flex justify-between">
            <span>BAYAR</span>
            <span>{rupiah(data.bayar)}</span>
          </div>
          <div className="flex justify-between">
            <span>KEMBALIAN</span>
            <span>{rupiah(data.kembalian)}</span>
          </div>
          <p className="mt-3 text-center">~ Semoga Bermanfaat ~</p>
        </div>
        <GlassButton ikon="fa-solid fa-print" onClick={() => window.print()} className="w-full">
          Cetak Struk
        </GlassButton>
      </div>
    </GlassModal>
  );
}
