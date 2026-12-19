"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import WidgetStat from "@/components/dashboard/WidgetStat";
import FlatpickrCalendar from "@/components/ui/FlatpickrCalendar";
import GlassCard from "@/components/ui/GlassCard";
import { toastError } from "@/components/ui/swal";
import { ambilJson, type ApiSukses } from "@/lib/queries";
import { rupiah } from "@/lib/types/transaksi";

interface MetodeRow {
  metode: string;
  total: number;
}

interface KategoriRow {
  kategori: string;
  total: number;
}

interface LabaRugiResponse {
  periode: { dari: string; sampai: string };
  penjualanBersih: number;
  hpp: number;
  labaKotor: number;
  biayaOperasional: number;
  biayaTersedia: boolean;
  labaBersih: number | null;
  jumlahTransaksiPenjualan: number;
  jumlahTransaksiPengeluaran: number;
  hppLengkap: boolean;
  detailModalKosong: number;
  jumlahBarisDetail: number;
  nilaiPersediaan: number;
  biayaPerKategori: KategoriRow[];
  arusKas: {
    kasMasuk: number;
    kasKeluar: number;
    selisih: number;
    masukPerMetode: MetodeRow[];
    keluarPerMetode: MetodeRow[];
    pembelianTanpaMetode: number;
  };
  dibuatPada: string;
}

interface LaporanLabaRugiProps {
  bolehKelolaPengeluaran?: boolean;
}

function tanggalIndo(s: string): string {
  const d = new Date(`${s}T00:00:00`);
  if (Number.isNaN(d.getTime())) return s;
  return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
}

function labelKategori(k: string): string {
  if (!k) return "-";
  return k.charAt(0).toUpperCase() + k.slice(1);
}

function labelMetode(m: string): string {
  if (m === "TANPA_METODE") return "Tanpa metode";
  return m.split("_").join(" ");
}

export default function LaporanLabaRugi({ bolehKelolaPengeluaran }: LaporanLabaRugiProps) {
  const [rentang, setRentang] = useState<string[]>([]);
  const parameter = useMemo(() => {
    const qs = new URLSearchParams();
    if (rentang.length === 2) {
      if (rentang[0]) qs.set("dari", rentang[0].split("/").reverse().join("-"));
      if (rentang[1]) qs.set("sampai", rentang[1].split("/").reverse().join("-"));
    }
    return { dari: qs.get("dari") ?? "", sampai: qs.get("sampai") ?? "", qs: qs.toString() };
  }, [rentang]);
  const { data, isPending } = useQuery<LabaRugiResponse>({
    queryKey: ["laporan", "laba-rugi", parameter.dari, parameter.sampai],
    queryFn: async () => {
      try {
        const json = await ambilJson<ApiSukses<LabaRugiResponse>>(
          `/api/laporan/laba-rugi?${parameter.qs}`,
          undefined,
          "Gagal memuat laporan laba rugi"
        );
        return json.data;
      } catch (e) {
        toastError(e instanceof Error && e.message ? e.message : "Tidak dapat terhubung ke server");
        throw e;
      }
    },
  });
  return (
    <div className="space-y-5">
      {/* Filter */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="w-full max-w-72">
          <label className="mb-1.5 block text-sm font-medium text-ink-soft dark:text-slate-300">
            Rentang Laporan
          </label>
          <FlatpickrCalendar
            mode="range"
            value={rentang}
            placeholder="Pilih rentang (default bulan ini)"
            onChange={(v) => setRentang(Array.isArray(v) ? v : [v])}
          />
        </div>
        {bolehKelolaPengeluaran && (
          <Link
            href="/pos/pengeluaran"
            className="inline-flex items-center gap-2 rounded-[14px] border border-pv-ink/20 bg-pv-lime px-4 py-2.5 text-sm font-semibold text-pv-ink transition hover:bg-pv-lime-dark dark:border-line-dark"
          >
            <i className="fa-solid fa-money-bill-wave" aria-hidden="true" />
            Kelola Biaya Operasional
          </Link>
        )}
      </div>
      {isPending || !data ? (
        <GlassCard className="p-8 text-center text-sm text-ink-soft dark:text-ink-faint">
          Memuat laporan laba rugi…
        </GlassCard>
      ) : (
        <>
          <p className="text-sm text-ink-soft dark:text-ink-faint">
            Periode <b>{tanggalIndo(data.periode.dari)}</b> s/d <b>{tanggalIndo(data.periode.sampai)}</b>
            {" · "}
            {data.jumlahTransaksiPenjualan} transaksi penjualan
          </p>
          {/* Ringkasan laba rugi */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <WidgetStat
              icon="fa-solid fa-cash-register"
              label="Penjualan Bersih"
              nilai={rupiah(data.penjualanBersih)}
              sub="Setelah diskon"
              warna="text-accent"
              urutan={0}
            />
            <WidgetStat
              icon="fa-solid fa-boxes-packing"
              label="HPP"
              nilai={rupiah(data.hpp)}
              sub="Snapshot modal per baris"
              warna="text-amber-500"
              urutan={1}
            />
            <WidgetStat
              icon="fa-solid fa-chart-line"
              label="Laba Kotor"
              nilai={rupiah(data.labaKotor)}
              sub="Penjualan − HPP"
              warna="text-accent"
              urutan={2}
            />
            <WidgetStat
              icon="fa-solid fa-receipt"
              label="Biaya Operasional"
              nilai={rupiah(data.biayaOperasional)}
              sub={data.biayaTersedia ? `${data.jumlahTransaksiPengeluaran} catatan` : "Belum tersedia"}
              warna="text-destructive"
              urutan={3}
            />
            <WidgetStat
              icon="fa-solid fa-sack-dollar"
              label="Laba Bersih"
              nilai={data.labaBersih === null ? "—" : rupiah(data.labaBersih)}
              sub={data.labaBersih === null ? "Belum tersedia" : "Laba kotor − biaya operasional"}
              warna="text-primary"
              urutan={4}
            />
          </div>
          {!data.hppLengkap && (
            <div className="rounded-2xl border border-amber-300/60 bg-amber-50/70 px-5 py-4 text-sm text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-300">
              <p className="font-semibold">
                <i className="fa-solid fa-triangle-exclamation mr-1.5" aria-hidden="true" />
                HPP periode ini belum lengkap
              </p>
              <p className="mt-1 text-xs">
                {data.detailModalKosong} dari {data.jumlahBarisDetail} baris detail penjualan masih menyimpan
                harga modal 0 (transaksi lama). Laba kotor bisa lebih tinggi dari yang seharusnya sampai data
                historis dipulihkan.
              </p>
            </div>
          )}
          <div className="grid gap-4 lg:grid-cols-2">
            {/* Estimasi persediaan */}
            <GlassCard>
              <div className="p-5">
                <p className="text-xs font-medium text-ink-soft dark:text-ink-faint">
                  Estimasi Nilai Persediaan
                </p>
                <p className="mt-2 font-heading text-2xl font-bold">{rupiah(data.nilaiPersediaan)}</p>
                <p className="mt-2 text-xs text-ink-soft dark:text-ink-faint">
                  Dihitung dari stok saat ini × harga modal aktif. Angka ini bukan mutasi persediaan historis
                  dan tidak sama dengan beban pembelian.
                </p>
              </div>
            </GlassCard>
            {/* Biaya per kategori */}
            <GlassCard>
              <div className="p-5">
                <p className="text-xs font-medium text-ink-soft dark:text-ink-faint">
                  Biaya Operasional per Kategori
                </p>
                {!data.biayaTersedia ? (
                  <p className="mt-3 text-sm text-ink-soft dark:text-ink-faint">
                    Pencatatan biaya belum tersedia.
                  </p>
                ) : data.biayaPerKategori.length === 0 ? (
                  <p className="mt-3 text-sm text-ink-soft dark:text-ink-faint">
                    Belum ada biaya operasional pada periode ini.
                  </p>
                ) : (
                  <ul className="mt-3 space-y-2 text-sm">
                    {data.biayaPerKategori.map((k) => (
                      <li key={k.kategori} className="flex items-center justify-between gap-3">
                        <span className="text-ink-soft dark:text-slate-300">{labelKategori(k.kategori)}</span>
                        <span className="font-data font-semibold">{rupiah(k.total)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </GlassCard>
          </div>
          {/* Arus kas sederhana */}
          <div className="pt-2">
            <h3 className="font-heading text-lg font-semibold">Arus Kas (Estimasi)</h3>
            <p className="mt-1 text-xs text-ink-soft dark:text-ink-faint">
              Pembelian stok dicatat sebagai kas keluar, tetapi belum dapat dikelompokkan per metode bayar
              karena transaksi pembelian belum menyimpan metode pembayaran.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <WidgetStat
              icon="fa-solid fa-arrow-down"
              label="Kas Masuk"
              nilai={rupiah(data.arusKas.kasMasuk)}
              sub="Dari penjualan"
              warna="text-accent"
              urutan={0}
            />
            <WidgetStat
              icon="fa-solid fa-arrow-up"
              label="Kas Keluar"
              nilai={rupiah(data.arusKas.kasKeluar)}
              sub="Pembelian + biaya operasional"
              warna="text-destructive"
              urutan={1}
            />
            <WidgetStat
              icon="fa-solid fa-scale-balanced"
              label="Selisih Kas"
              nilai={rupiah(data.arusKas.selisih)}
              sub="Masuk − keluar"
              warna={data.arusKas.selisih >= 0 ? "text-primary" : "text-destructive"}
              urutan={2}
            />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <GlassCard>
              <div className="p-5">
                <p className="text-xs font-medium text-ink-soft dark:text-ink-faint">Kas Masuk per Metode</p>
                {data.arusKas.masukPerMetode.length === 0 ? (
                  <p className="mt-3 text-sm text-ink-soft dark:text-ink-faint">Belum ada penjualan.</p>
                ) : (
                  <ul className="mt-3 space-y-2 text-sm">
                    {data.arusKas.masukPerMetode.map((m) => (
                      <li key={m.metode} className="flex items-center justify-between gap-3">
                        <span className="text-ink-soft dark:text-slate-300">{labelMetode(m.metode)}</span>
                        <span className="font-data font-semibold">{rupiah(m.total)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </GlassCard>
            <GlassCard>
              <div className="p-5">
                <p className="text-xs font-medium text-ink-soft dark:text-ink-faint">Kas Keluar per Metode</p>
                {data.arusKas.keluarPerMetode.length === 0 && data.arusKas.pembelianTanpaMetode <= 0 ? (
                  <p className="mt-3 text-sm text-ink-soft dark:text-ink-faint">Belum ada kas keluar.</p>
                ) : (
                  <ul className="mt-3 space-y-2 text-sm">
                    {data.arusKas.keluarPerMetode.map((m) => (
                      <li key={m.metode} className="flex items-center justify-between gap-3">
                        <span className="text-ink-soft dark:text-slate-300">{labelMetode(m.metode)}</span>
                        <span className="font-data font-semibold">{rupiah(m.total)}</span>
                      </li>
                    ))}
                    {data.arusKas.pembelianTanpaMetode > 0 && (
                      <li className="flex items-center justify-between gap-3">
                        <span className="text-ink-soft dark:text-slate-300">Pembelian (tanpa metode)</span>
                        <span className="font-data font-semibold">
                          {rupiah(data.arusKas.pembelianTanpaMetode)}
                        </span>
                      </li>
                    )}
                  </ul>
                )}
              </div>
            </GlassCard>
          </div>
          <p className="text-xs text-ink-soft dark:text-ink-faint">
            Definisi: penjualan bersih = sub_total setelah diskon; HPP = Σ(qty × harga modal snapshot); laba
            kotor = penjualan − HPP; laba bersih = laba kotor − biaya operasional. Laporan dibuat{" "}
            {data.dibuatPada} WIB.
          </p>
        </>
      )}
    </div>
  );
}
