import Link from "next/link";
import moment from "moment-timezone";
import GrafikTrenPenjualan from "@/components/charts/GrafikTrenPenjualan";
import { apiGet, sesiPos } from "@/lib/backend";
import { formatAngka, formatRupiah, formatWib, tanggalWib } from "@/lib/format";

export const dynamic = "force-dynamic";

// Visual pass adapted with guidance from unslop by Damir Sokolovsky (@heydamir), CC BY 4.0.

interface DataUjiPos {
  jmlBarang: number;
  jmlPengguna: number;
  jualHariIni: { n: number; total: string };
  omzetBulan: { total: string };
  jual12: { tgl: string; total: string }[];
}

interface BarangKasir {
  id: number;
  namaBarang: string;
  stok: number;
  satuan: string | null;
}

interface LaporanPenjualan {
  ringkasan: { harian: number; bulanan: number; tahunan: number; seluruhnya: number };
  jumlahTransaksi: number;
}

interface LabaRugi {
  penjualanBersih: number;
}

interface TransaksiRingkas {
  id: number;
  kdTansaksiJual: string;
  tglWktTransaksi: string | null;
  subTotal: string;
  jenisPembayaran: string;
}

const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

export default async function DashboardPage() {
  const sesi = await sesiPos();
  const data = await apiGet<DataUjiPos>("/api/dashboard/pos");
  if (!data) return null;
  const sekarang = moment.tz("Asia/Jakarta");
  const hariIni = sekarang.format("YYYY-MM-DD");
  const awalBulan = sekarang.clone().startOf("month").format("YYYY-MM-DD");
  const bolehLaporanJual = Boolean(sesi.izin?.["nav_laporan_penjualan"]?.tampil);
  const bolehLabaRugi = Boolean(sesi.izin?.["nav_laporan_laba_rugi"]?.tampil);

  const [barangKasir, laporanJual, labaRugi, transaksiTerbaru] = await Promise.all([
    apiGet<BarangKasir[]>("/api/kasir/barang"),
    bolehLaporanJual
      ? apiGet<LaporanPenjualan>(`/api/laporan/penjualan?dari=2000-01-01&sampai=${hariIni}`)
      : Promise.resolve(null),
    bolehLabaRugi
      ? apiGet<LabaRugi>(`/api/laporan/laba-rugi?dari=${awalBulan}&sampai=${hariIni}`)
      : Promise.resolve(null),
    apiGet<TransaksiRingkas[]>("/api/penjualan?limit=5"),
  ]);

  // Agregasi penjualan per bulan (12 bulan terakhir)
  const perBulan = new Map<string, number>();
  for (let i = 11; i >= 0; i--) {
    const m = sekarang.clone().subtract(i, "months");
    perBulan.set(m.format("YYYY-MM"), 0);
  }
  for (const row of data.jual12) {
    if (!row.tgl) continue;
    const kunci = moment(row.tgl).tz("Asia/Jakarta").format("YYYY-MM");
    if (perBulan.has(kunci)) {
      perBulan.set(kunci, (perBulan.get(kunci) ?? 0) + parseFloat(row.total));
    }
  }
  const dataGrafik = Array.from(perBulan.entries()).map(([k, v]) => ({
    label: BULAN[Number(k.slice(5, 7)) - 1],
    nilai: v,
  }));
  const tanggal = tanggalWib(sekarang.toDate());
  const totalStok = barangKasir
    ? barangKasir.reduce((jumlah, barang) => jumlah + (Number(barang.stok) || 0), 0)
    : null;
  const totalPenjualan = laporanJual?.ringkasan.seluruhnya ?? Number(data.omzetBulan.total);
  const totalTransaksi = laporanJual?.jumlahTransaksi ?? data.jualHariIni.n;
  const pendapatan =
    labaRugi?.penjualanBersih ?? laporanJual?.ringkasan.bulanan ?? Number(data.omzetBulan.total);

  const stats: { label: string; nilai: string; detail: string; ikon: string }[] = [
    {
      label: "Total penjualan",
      nilai: formatRupiah(totalPenjualan),
      detail: laporanJual
        ? `Sepanjang waktu • hari ini ${formatRupiah(data.jualHariIni.total)}`
        : `Omzet bulan ini ${formatRupiah(data.omzetBulan.total)}`,
      ikon: "fa-solid fa-sack-dollar",
    },
    {
      label: "Total transaksi",
      nilai: formatAngka(totalTransaksi),
      detail: laporanJual
        ? `Sepanjang waktu • ${formatAngka(data.jualHariIni.n)} hari ini`
        : `${formatAngka(data.jualHariIni.n)} transaksi hari ini`,
      ikon: "fa-solid fa-receipt",
    },
    {
      label: "Total produk",
      nilai: formatAngka(data.jmlBarang),
      detail: "Barang terdaftar",
      ikon: "fa-solid fa-boxes-stacked",
    },
    {
      label: "Total stok",
      nilai: totalStok === null ? "—" : formatAngka(totalStok),
      detail: totalStok === null ? "Data stok tidak tersedia" : "Unit tersedia",
      ikon: "fa-solid fa-warehouse",
    },
    {
      label: "Total pengguna",
      nilai: formatAngka(data.jmlPengguna),
      detail: "Akun terdaftar",
      ikon: "fa-solid fa-users",
    },
    {
      label: "Pendapatan",
      nilai: formatRupiah(pendapatan),
      detail: labaRugi ? "Bulan ini setelah diskon & retur" : "Omzet bulan berjalan",
      ikon: "fa-solid fa-chart-line",
    },
  ];
  const bulanTeratas = [...dataGrafik].sort((a, b) => b.nilai - a.nilai).slice(0, 3);
  const adaOmzet = bulanTeratas.some((bulan) => bulan.nilai > 0);
  const aktivitas = [
    ...(transaksiTerbaru ?? []).slice(0, 3).map((trx) => ({
      jenis: "transaksi" as const,
      judul: `Penjualan ${trx.kdTansaksiJual}`,
      keterangan: `${formatRupiah(trx.subTotal)} • ${trx.jenisPembayaran || "-"}`,
      waktu: trx.tglWktTransaksi,
    })),
    ...(barangKasir ?? [])
      .filter((barang) => barang.stok <= 5)
      .sort((a, b) => a.stok - b.stok)
      .slice(0, 2)
      .map((barang) => ({
        jenis: "stok" as const,
        judul: barang.namaBarang,
        keterangan: `Sisa stok ${formatAngka(barang.stok)}${barang.satuan ? ` ${barang.satuan}` : ""}`,
        waktu: null,
      })),
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs text-ink-soft dark:text-ink-faint"
          >
            <span>Workspace</span>
            <i className="fa-solid fa-chevron-right text-[9px]" aria-hidden="true" />
            <span className="font-medium text-primary">Dashboard</span>
          </nav>
          <h1 className="mt-3 font-heading text-2xl font-semibold text-ink dark:text-white sm:text-3xl">
            Ringkasan penjualan
          </h1>
          <p className="mt-1 text-sm capitalize text-ink-soft dark:text-ink-faint">{tanggal}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {bolehLaporanJual && (
            <Link
              href="/pos/laporan/penjualan"
              className="inline-flex h-10 items-center gap-2 rounded-[14px] border border-line bg-surface px-4 text-sm font-medium text-ink-soft transition-colors hover:border-pv-ink/40 hover:bg-pv-lime/40 hover:text-ink dark:border-line-dark dark:bg-surface-dark dark:text-slate-300 dark:hover:bg-pv-lime/10 dark:hover:text-pv-lime"
            >
              <i className="fa-solid fa-chart-line text-xs" aria-hidden="true" />
              Lihat laporan
            </Link>
          )}
          <Link
            href="/pos/penjualan"
            className="inline-flex h-10 items-center gap-2 rounded-[14px] bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pv-lime/70 focus-visible:ring-offset-2"
          >
            <i className="fa-solid fa-cash-register text-xs" aria-hidden="true" />
            Buka kasir
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((s) => (
          <section
            key={s.label}
            className="rounded-3xl border border-line bg-surface p-5 shadow-soft transition-colors hover:border-pv-ink/30 dark:border-line-dark dark:bg-surface-dark dark:hover:border-pv-lime/40"
          >
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm font-medium text-ink-soft dark:text-slate-300">{s.label}</p>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pv-lime text-pv-ink dark:bg-pv-lime/15 dark:text-pv-lime">
                <i className={`${s.ikon} text-sm`} aria-hidden="true" />
              </span>
            </div>
            <p className="mt-4 font-heading text-2xl font-semibold tabular-nums text-ink dark:text-white sm:text-[28px]">
              {s.nilai}
            </p>
            <p className="mt-1 text-xs text-ink-soft dark:text-ink-faint">{s.detail}</p>
          </section>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.8fr)_minmax(280px,0.8fr)]">
        <GrafikTrenPenjualan data={dataGrafik} />

        <section className="rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-line-dark dark:bg-surface-dark sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-heading text-base font-semibold text-ink dark:text-white">
                Performa bulanan
              </h2>
              <p className="mt-1 text-xs text-ink-soft dark:text-ink-faint">
                Omzet tertinggi dalam 12 bulan
              </p>
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-muted text-ink-soft dark:bg-white/5 dark:text-slate-300">
              <i className="fa-solid fa-ranking-star text-sm" aria-hidden="true" />
            </span>
          </div>

          {adaOmzet ? (
            <ol className="mt-6 space-y-2">
              {bulanTeratas.map((bulan, index) => (
                <li
                  key={bulan.label}
                  className="flex items-center gap-3 rounded-xl border border-line/80 px-3 py-3 dark:border-line-dark"
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                      index === 0
                        ? "bg-pv-lime text-pv-ink"
                        : "bg-surface-muted text-ink-soft dark:bg-white/5 dark:text-slate-300"
                    }`}
                  >
                    {index + 1}
                  </span>
                  <span className="flex-1 text-sm font-medium text-ink dark:text-slate-200">{bulan.label}</span>
                  <span className="text-right text-sm font-semibold tabular-nums text-ink dark:text-white">
                    {formatRupiah(String(bulan.nilai))}
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <div className="mt-6 rounded-xl bg-surface-muted px-4 py-6 text-center dark:bg-white/5">
              <p className="text-sm font-medium text-ink dark:text-slate-200">Belum ada data omzet</p>
              <p className="mt-1 text-xs text-ink-soft dark:text-ink-faint">
                Data penjualan bulanan akan muncul di sini
              </p>
            </div>
          )}
        </section>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(300px,0.8fr)]">
        <section className="rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-line-dark dark:bg-surface-dark sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-heading text-base font-semibold text-ink dark:text-white">
                Transaksi terbaru
              </h2>
              <p className="mt-1 text-xs text-ink-soft dark:text-ink-faint">
                Lima transaksi terakhir
              </p>
            </div>
            <Link
              href="/pos/penjualan?tab=riwayat"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary transition-colors hover:text-primary-dark"
            >
              Lihat semua
              <i className="fa-solid fa-arrow-right text-[10px]" aria-hidden="true" />
            </Link>
          </div>

          {transaksiTerbaru && transaksiTerbaru.length > 0 ? (
            <>
              <ul className="mt-5 space-y-3 lg:hidden">
                {transaksiTerbaru.map((trx) => (
                  <li
                    key={trx.id}
                    className="rounded-2xl border border-line bg-surface p-4 shadow-soft dark:border-line-dark dark:bg-surface-dark"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-faint dark:text-ink-soft">
                          Kode
                        </p>
                        <p className="mt-0.5 break-all font-data text-xs text-ink-soft dark:text-ink-faint">
                          {trx.kdTansaksiJual}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-pv-lime/30 px-2.5 py-1 text-xs font-semibold text-pv-ink dark:bg-pv-lime/15 dark:text-pv-lime">
                        {trx.jenisPembayaran || "-"}
                      </span>
                    </div>
                    <dl className="mt-3 grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2">
                      <div>
                        <dt className="font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-faint dark:text-ink-soft">
                          Tanggal
                        </dt>
                        <dd className="mt-0.5 break-words text-sm text-ink dark:text-slate-200">
                          {formatWib(trx.tglWktTransaksi)}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-faint dark:text-ink-soft">
                          Total
                        </dt>
                        <dd className="mt-0.5 font-data text-sm font-semibold text-ink dark:text-white">
                          {formatRupiah(trx.subTotal)}
                        </dd>
                      </div>
                    </dl>
                  </li>
                ))}
              </ul>
              <div className="mt-5 hidden overflow-x-auto lg:block">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-line text-[11px] uppercase tracking-[0.12em] text-ink-soft dark:border-line-dark dark:text-ink-faint">
                      <th className="pb-3 font-semibold">Kode</th>
                      <th className="pb-3 font-semibold">Tanggal</th>
                      <th className="pb-3 font-semibold">Metode</th>
                      <th className="pb-3 text-right font-semibold">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transaksiTerbaru.map((trx) => (
                      <tr
                        key={trx.id}
                        className="border-b border-line/60 last:border-0 dark:border-line-dark/60"
                      >
                        <td className="py-3 pr-4 font-data text-xs text-ink-soft dark:text-ink-faint">
                          {trx.kdTansaksiJual}
                        </td>
                        <td className="py-3 pr-4 text-ink dark:text-slate-200">
                          {formatWib(trx.tglWktTransaksi)}
                        </td>
                        <td className="py-3 pr-4">
                          <span className="rounded-full bg-pv-lime/30 px-2.5 py-1 text-xs font-semibold text-pv-ink dark:bg-pv-lime/15 dark:text-pv-lime">
                            {trx.jenisPembayaran || "-"}
                          </span>
                        </td>
                        <td className="py-3 text-right font-data font-semibold text-ink dark:text-white">
                          {formatRupiah(trx.subTotal)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="mt-5 rounded-xl bg-surface-muted px-4 py-8 text-center dark:bg-white/5">
              <p className="text-sm font-medium text-ink dark:text-slate-200">Belum ada transaksi</p>
              <p className="mt-1 text-xs text-ink-soft dark:text-ink-faint">
                Transaksi baru akan muncul di sini
              </p>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-line-dark dark:bg-surface-dark sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-heading text-base font-semibold text-ink dark:text-white">
                Aktivitas terbaru
              </h2>
              <p className="mt-1 text-xs text-ink-soft dark:text-ink-faint">
                Transaksi dan stok yang perlu perhatian
              </p>
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-muted text-ink-soft dark:bg-white/5 dark:text-slate-300">
              <i className="fa-solid fa-clock-rotate-left text-sm" aria-hidden="true" />
            </span>
          </div>

          {aktivitas.length > 0 ? (
            <ul className="mt-5 space-y-3">
              {aktivitas.map((item, index) => (
                <li
                  key={`${item.jenis}-${index}`}
                  className="flex items-start gap-3 rounded-xl border border-line/70 px-3 py-3 dark:border-line-dark/70"
                >
                  <span
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      item.jenis === "stok"
                        ? "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400"
                        : "bg-primary-soft text-primary dark:bg-primary/15 dark:text-primary-light"
                    }`}
                  >
                    <i
                      className={`fa-solid ${
                        item.jenis === "stok" ? "fa-triangle-exclamation" : "fa-receipt"
                      } text-xs`}
                      aria-hidden="true"
                    />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink dark:text-slate-200">
                      {item.judul}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-soft dark:text-ink-faint">
                      {item.keterangan}
                    </p>
                  </div>
                  <span className="shrink-0 text-[10px] font-medium text-ink-faint dark:text-ink-soft">
                    {item.waktu ? formatWib(item.waktu) : "Stok"}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-5 rounded-xl bg-surface-muted px-4 py-8 text-center dark:bg-white/5">
              <p className="text-sm font-medium text-ink dark:text-slate-200">Belum ada aktivitas</p>
              <p className="mt-1 text-xs text-ink-soft dark:text-ink-faint">
                Aktivitas transaksi akan muncul di sini
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
