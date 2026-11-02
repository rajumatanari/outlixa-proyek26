import moment from "moment-timezone";
import GlassCard from "@/components/ui/GlassCard";
import GrafikBatang from "@/components/charts/GrafikBatang";
import WidgetStat from "@/components/dashboard/WidgetStat";
import { apiGet, sesiPos } from "@/lib/backend";
import { formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

interface DataUjiPos {
  jmlBarang: number;
  jmlPengguna: number;
  jualHariIni: { n: number; total: string };
  omzetBulan: { total: string };
  jual12: { tgl: string; total: string }[];
}

export default async function DashboardPage() {
  const session = await sesiPos();
  const data = await apiGet<DataUjiPos>("/api/dashboard/pos");
  if (!data) return null;

  // Agregasi penjualan per bulan (12 bulan terakhir)
  const perBulan = new Map<string, number>();
  for (let i = 11; i >= 0; i--) {
    const m = moment.tz("Asia/Jakarta").subtract(i, "months");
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
    label: moment(`${k}-01`).format("MMM"),
    nilai: v,
  }));

  const stats = [
    {
      icon: "fa-solid fa-boxes-stacked",
      label: "Total Barang",
      nilai: String(data.jmlBarang),
      warna: "text-primary",
    },
    {
      icon: "fa-solid fa-cart-shopping",
      label: "Transaksi Hari Ini",
      nilai: `${data.jualHariIni.n}`,
      sub: `Nilai ${formatRupiah(data.jualHariIni.total)}`,
      warna: "text-accent",
    },
    {
      icon: "fa-solid fa-sack-dollar",
      label: "Omzet Bulan Ini",
      nilai: formatRupiah(data.omzetBulan.total),
      warna: "text-amber-500",
    },
    {
      icon: "fa-solid fa-users",
      label: "Pengguna Toko",
      nilai: String(data.jmlPengguna),
      warna: "text-secondary",
    },
  ];

  return (
    <div className="space-y-6">
      <GlassCard className="animate__animated animate__fadeInDown animate__faster p-6 sm:p-8">
        <h1 className="font-heading text-2xl font-bold">
          Halo, {session.namaLengkap}!
        </h1>
        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
          Ringkasan tokomu hari ini —{" "}
          {moment.tz("Asia/Jakarta").format("dddd, DD MMMM YYYY")}
        </p>
      </GlassCard>

      {/* Widget statistik beranimasi */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s, i) => (
          <WidgetStat key={s.label} {...s} urutan={i} />
        ))}
      </div>

      {/* Grafik penjualan 12 bulan */}
      <GrafikBatang
        judul="Tren Penjualan 12 Bulan Terakhir"
        data={dataGrafik}
        tipe="rupiah"
        warna="#6366F1"
      />

      <GlassCard className="p-6">
        <h2 className="flex items-center gap-2 font-heading text-lg font-semibold">
          <i className="fa-solid fa-rocket text-primary" aria-hidden="true" />
          Modul POS
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Gunakan menu di sidebar untuk mulai bertransaksi.
        </p>
      </GlassCard>
    </div>
  );
}
