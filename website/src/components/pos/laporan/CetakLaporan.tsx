"use client";

import QrCode from "@/components/ui/QrCode";
import { formatWib, tanggalWib } from "@/lib/format";
import { rupiah } from "@/lib/types/transaksi";

export interface DataCetakLaporan {
  jenisLabel: string;
  namaToko: string;
  alamatToko: string | null;
  teleponToko: string | null;
  dari: string;
  sampai: string;
  dibuatPada: string;
  dicetakOleh: string;
  kodePrint: string;
  totalPeriode: number;
  jumlahTrx: number;
  baris: Array<{ tgl: string; kode: string; pihak: string; qty: number; total: number }>;
  /** Catatan bila tabel detail dibatasi (total tetap dari seluruh periode). */
  catatan?: string;
}

/** Layout cetak laporan (PDF via print CSS) + QR Code verifikasi. */
export default function CetakLaporan({ data }: { data: DataCetakLaporan }) {
  const qrPayload = [
    "LPJ-STRONEX",
    data.jenisLabel.toUpperCase(),
    data.namaToko,
    `${data.dari} s/d ${data.sampai}`,
    `NO:${data.kodePrint}`,
    `TOTAL:${data.totalPeriode}`,
    `TRX:${data.jumlahTrx}`,
    `CETAK:${data.dibuatPada}`,
  ].join("|");
  return (
    <div className="print-area mx-auto w-full max-w-3xl rounded-xl bg-white p-8 text-slate-900 shadow-inner">
      {/* Kop */}
      <div className="flex items-start justify-between border-b-2 border-black pb-3">
        <div>
          <h1 className="text-xl font-bold uppercase">{data.namaToko || "STRONEX"}</h1>
          {data.alamatToko && <p className="text-xs">{data.alamatToko}</p>}
          {data.teleponToko && <p className="text-xs">Telp/WA: {data.teleponToko}</p>}
        </div>
        <QrCode value={qrPayload} size={84} ariaLabel="QR verifikasi laporan" />
      </div>
      <div className="mt-4 text-center">
        <h2 className="text-base font-bold uppercase underline">Laporan {data.jenisLabel}</h2>
        <p className="text-xs">
          Periode: {tanggalWib(data.dari)} s/d {tanggalWib(data.sampai)}
        </p>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1 text-xs">
        <p>
          No. Print : <b>{data.kodePrint}</b>
        </p>
        <p>Dicetak : {formatWib(data.dibuatPada)}</p>
        <p>Oleh : {data.dicetakOleh}</p>
        <p>Jumlah Transaksi : {data.jumlahTrx}</p>
      </div>
      {data.catatan && <p className="mt-2 text-[10px] italic text-gray-600">{data.catatan}</p>}
      {/* Tabel transaksi */}
      <table className="mt-4 w-full border-collapse text-[11px]">
        <thead>
          <tr className="bg-gray-100 text-left">
            <th className="border border-gray-400 px-2 py-1">No</th>
            <th className="border border-gray-400 px-2 py-1">Tanggal</th>
            <th className="border border-gray-400 px-2 py-1">Kode</th>
            <th className="border border-gray-400 px-2 py-1">
              {data.jenisLabel === "Penjualan" ? "Bayar" : "Supplier"}
            </th>
            <th className="border border-gray-400 px-2 py-1 text-center">Qty</th>
            <th className="border border-gray-400 px-2 py-1 text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          {data.baris.map((b, i) => (
            <tr key={`${b.kode}-${i}`}>
              <td className="border border-gray-400 px-2 py-1">{i + 1}</td>
              <td className="border border-gray-400 px-2 py-1 whitespace-nowrap">{tanggalWib(b.tgl)}</td>
              <td className="border border-gray-400 px-2 py-1 font-mono">{b.kode}</td>
              <td className="border border-gray-400 px-2 py-1">{b.pihak}</td>
              <td className="border border-gray-400 px-2 py-1 text-center">{b.qty}</td>
              <td className="border border-gray-400 px-2 py-1 text-right">{rupiah(b.total)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="bg-gray-100 font-bold">
            <td className="border border-gray-400 px-2 py-1.5 text-right" colSpan={5}>
              TOTAL PERIODE
            </td>
            <td className="border border-gray-400 px-2 py-1.5 text-right">{rupiah(data.totalPeriode)}</td>
          </tr>
        </tfoot>
      </table>
      <div className="mt-6 flex items-end justify-between text-xs">
        <div className="text-center">
          <p>Mengetahui,</p>
          <div className="mt-12 w-40 border-t border-black pt-1">Pemilik/Pimpinan</div>
        </div>
        <div className="text-center text-[10px] text-gray-500">
          <p>Diverifikasi digital via QR Code</p>
          <p>STRONEX © {new Date().getFullYear()} · ROOT SQUAD</p>
        </div>
      </div>
    </div>
  );
}
