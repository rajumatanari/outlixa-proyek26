"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import GrafikBatang from "@/components/charts/GrafikBatang";
import WidgetStat from "@/components/dashboard/WidgetStat";
import FlatpickrCalendar from "@/components/ui/FlatpickrCalendar";
import GlassButton from "@/components/ui/GlassButton";
import GlassCard from "@/components/ui/GlassCard";
import GlassModal from "@/components/ui/GlassModal";
import { EmptyState, SkeletonTable } from "@/components/ui/skeleton/Skeleton";
import { toastError, toastSuccess } from "@/components/ui/swal";
import { ambilJson, type ApiSukses } from "@/lib/queries";
import CetakLaporan, { type DataCetakLaporan } from "./CetakLaporan";
import { rupiah } from "@/lib/types/transaksi";

interface DaftarRow {
  id: number;
  kode: string;
  tgl: string | null;
  totalQty: number;
  subTotal: string;
  pihak: string;
}

interface LaporanResponse {
  ringkasan: { harian: number; bulanan: number; tahunan: number; seluruhnya: number };
  trenBulanan: Array<{ label: string; nilai: number }>;
  daftar: DaftarRow[];
  identitas: string | null;
  dibuatPada: string;
}

export interface LaporanTransaksiProps {
  jenis: "penjualan" | "pembelian";
  menuCode: string;
  kasir: string;
}

/** Laporan generik penjualan/pembelian: ringkasan + grafik + cetak PDF + histori print. */
export default function LaporanTransaksi({ jenis, menuCode, kasir }: LaporanTransaksiProps) {
  const queryClient = useQueryClient();
  const [rentang, setRentang] = useState<string[]>([]);
  const [cetakOpen, setCetakOpen] = useState(false);
  const [dataCetak, setDataCetak] = useState<DataCetakLaporan | null>(null);
  const isJual = jenis === "penjualan";
  const jenisLabel = isJual ? "Penjualan" : "Pembelian";

  const parameter = useMemo(() => {
    const qs = new URLSearchParams();
    if (rentang.length === 2) {
      if (rentang[0]) qs.set("dari", rentang[0].split("/").reverse().join("-"));
      if (rentang[1]) qs.set("sampai", rentang[1].split("/").reverse().join("-"));
    }
    return { dari: qs.get("dari") ?? "", sampai: qs.get("sampai") ?? "", qs: qs.toString() };
  }, [rentang]);

  const { data, isPending } = useQuery<LaporanResponse>({
    queryKey: ["laporan", { jenis, dari: parameter.dari, sampai: parameter.sampai }],
    queryFn: async () => {
      try {
        const json = await ambilJson<ApiSukses<LaporanResponse>>(
          `/api/laporan/${jenis}?${parameter.qs}`,
          undefined,
          "Gagal memuat laporan",
        );
        return json.data;
      } catch (e) {
        toastError(e instanceof Error && e.message ? e.message : "Tidak dapat terhubung ke server");
        throw e;
      }
    },
  });

  const catatMutasi = useMutation({
    mutationFn: async (v: { jenis: string; dari: string; sampai: string }) =>
      ambilJson<ApiSukses<{ kode: string }>>(
        "/api/laporan/histori-print",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            jenis: v.jenis,
            dariTanggal: v.dari,
            sampaiTanggal: v.sampai,
          }),
        },
        "Gagal menyiapkan cetakan",
      ),
    onError: (e) => toastError(e.message),
  });

  async function catatDanCetak() {
    if (!data) return;
    const dari = rentang[0]?.split("/").reverse().join("-") ?? "";
    const sampai = rentang[1]?.split("/").reverse().join("-") ?? "";
    try {
      // Catat histori print dulu (alur sistem lama) → kode masuk ke kop
      const json = await catatMutasi.mutateAsync({
        jenis: isJual ? "pemasukan" : "pengeluaran",
        dari,
        sampai,
      });

      const baris = data.daftar.map((d) => ({
        tgl: d.tgl
          ? new Date(d.tgl).toLocaleDateString("id-ID", { day: "2-digit", month: "2-digit", year: "numeric" })
          : "-",
        kode: d.kode ?? "-",
        pihak: d.pihak,
        qty: d.totalQty,
        total: parseFloat(d.subTotal),
      }));
      const totalPeriode = baris.reduce((a, b) => a + b.total, 0);

      setDataCetak({
        jenisLabel,
        namaToko: data.identitas ?? "Outlixa",
        alamatToko: null,
        teleponToko: null,
        dari: rentang[0] ?? "awal bulan ini",
        sampai: rentang[1] ?? new Date().toLocaleDateString("id-ID"),
        dibuatPada: data.dibuatPada,
        dicetakOleh: kasir,
        kodePrint: json.data.kode,
        totalPeriode,
        jumlahTrx: baris.length,
        baris,
      });
      setCetakOpen(true);
    } catch {
      // pesan sudah ditampilkan onError
    }
  }

  function setelahCetakTutup() {
    setCetakOpen(false);
    toastSuccess(`Histori print ${jenisLabel} tercatat`);
    void queryClient.invalidateQueries({ queryKey: ["laporan"] });
  }

  const r = data?.ringkasan;

  return (
    <div className="space-y-5">
      {/* Filter + tombol cetak */}
      <div className="flex flex-wrap items-end gap-3">
        <div className="w-full max-w-72">
          <label className="mb-1.5 block text-sm font-medium text-slate-600 dark:text-slate-300">
            Rentang Laporan
          </label>
          <FlatpickrCalendar
            mode="range"
            value={rentang}
            placeholder="Pilih rentang (default bulan ini)"
            onChange={(v) => {
              const arr = Array.isArray(v) ? v : [v];
              setRentang(arr);
            }}
          />
        </div>
        <GlassButton ikon="fa-solid fa-file-pdf" varian="danger" onClick={catatDanCetak} disabled={!data}>
          Cetak PDF (QR Verifikasi)
        </GlassButton>
      </div>

      {/* Ringkasan */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {r && (
          <>
            <WidgetStat icon="fa-solid fa-sun" label={`Hari Ini`} nilai={rupiah(r.harian)} warna="text-accent" urutan={0} />
            <WidgetStat icon="fa-solid fa-calendar" label="Bulan Ini" nilai={rupiah(r.bulanan)} urutan={1} />
            <WidgetStat icon="fa-solid fa-calendar-days" label="Tahun Ini" nilai={rupiah(r.tahunan)} warna="text-secondary" urutan={2} />
            <WidgetStat icon="fa-solid fa-infinity" label="Seluruhnya" nilai={rupiah(r.seluruhnya)} warna="text-amber-500" urutan={3} />
          </>
        )}
      </div>

      {/* Grafik */}
      {data && (
        <GrafikBatang
          judul={`Tren ${jenisLabel} 12 Bulan`}
          data={data.trenBulanan}
          tipe="rupiah"
          warna={isJual ? "#6366F1" : "#059669"}
        />
      )}

      {/* Daftar transaksi periode */}
      <h3 className="pt-2 font-heading text-lg font-semibold">
        Detail Transaksi Periode Terpilih
      </h3>
      {isPending || !data ? (
        <SkeletonTable rows={6} cols={5} />
      ) : data.daftar.length === 0 ? (
        <EmptyState icon="fa-solid fa-receipt" title={`Belum ada ${jenisLabel.toLowerCase()} pada periode ini`} />
      ) : (
        <GlassCard className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead>
              <tr className="border-b border-black/5 text-xs uppercase text-slate-500 dark:border-white/10 dark:text-slate-400">
                <th className="px-4 py-3 font-heading">Kode</th>
                <th className="px-4 py-3 font-heading">Tanggal</th>
                <th className="px-4 py-3 font-heading">{isJual ? "Bayar" : "Supplier"}</th>
                <th className="px-4 py-3 text-center font-heading">Qty</th>
                <th className="px-4 py-3 text-right font-heading">Total</th>
              </tr>
            </thead>
            <tbody>
              {data.daftar.map((d) => (
                <tr key={d.id} className="border-b border-black/5 last:border-b-0 dark:border-white/5">
                  <td className="px-4 py-2.5 font-data text-xs">{d.kode}</td>
                  <td className="px-4 py-2.5">
                    {d.tgl ? new Date(d.tgl).toLocaleString("id-ID", { dateStyle: "short", timeStyle: "short" }) : "-"}
                  </td>
                  <td className="px-4 py-2.5">{d.pihak}</td>
                  <td className="px-4 py-2.5 text-center font-data">{d.totalQty}</td>
                  <td className="px-4 py-2.5 text-right font-data font-semibold">
                    {rupiah(parseFloat(d.subTotal))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </GlassCard>
      )}

      {/* Modal pratinjau cetak */}
      <GlassModal open={cetakOpen} onClose={() => setCetakOpen(false)} title="Pratinjau Cetak Laporan" size="xl">
        {dataCetak && (
          <div className="space-y-4">
            <CetakLaporan data={dataCetak} />
            <div className="flex justify-end gap-2 no-print">
              <GlassButton varian="ghost" onClick={() => setCetakOpen(false)}>
                Tutup
              </GlassButton>
              <GlassButton ikon="fa-solid fa-print" onClick={() => window.print()}>
                Cetak / Simpan PDF
              </GlassButton>
            </div>
          </div>
        )}
      </GlassModal>

      {cetakOpen && (
        <p className="sr-only">
          Setelah jendela cetak ditutup, tekan tombol Selesai untuk menandai histori.
        </p>
      )}
      {!cetakOpen && dataCetak && (
        <SelesaiCetak onDone={setelahCetakTutup} />
      )}
    </div>
  );
}

/** Tombol konfirmasi pasca-cetak (menandai histori sudah dicetak). */
function SelesaiCetak({ onDone }: { onDone: () => void }) {
  return (
    <div className="fixed bottom-6 right-6 z-[110] no-print">
      <GlassButton ikon="fa-solid fa-check" varian="success" onClick={onDone}>
        Selesai — Tandai Histori
      </GlassButton>
    </div>
  );
}
