import moment from "moment-timezone";
import GrafikBatang from "@/components/charts/GrafikBatang";
import WidgetStat from "@/components/dashboard/WidgetStat";
import { apiGet, sesiPlatform } from "@/lib/backend";
import { formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

interface DataUjiPlatform {
  toko: { total: number; aktif: number; trial: number; suspended: number };
  tagihan: { jumlah: number; total: string };
  mrr: { total: string };
  pendapatan: { periode: string; total: string }[];
  tokoBaru: { dibuatPada: string | null }[];
}

export default async function PlatformDashboardPage() {
  await sesiPlatform();
  const data = await apiGet<DataUjiPlatform>("/api/dashboard/platform");
  if (!data) return null;

  // Grafik pendapatan per bulan (invoice PAID, isi 6 bulan terakhir)
  const pendapatanMap = new Map<string, number>();
  for (let i = 5; i >= 0; i--) {
    pendapatanMap.set(moment.tz("Asia/Jakarta").subtract(i, "months").format("YYYY-MM"), 0);
  }
  for (const r of data.pendapatan) {
    if (pendapatanMap.has(r.periode)) {
      pendapatanMap.set(r.periode, (pendapatanMap.get(r.periode) ?? 0) + parseFloat(r.total));
    }
  }
  const grafikPendapatan = Array.from(pendapatanMap.entries()).map(([k, v]) => ({
    label: moment(`${k}-01`).format("MMM"),
    nilai: v,
  }));

  // Grafik toko baru per bulan
  const tokoBaruMap = new Map<string, number>();
  for (let i = 5; i >= 0; i--) {
    tokoBaruMap.set(moment.tz("Asia/Jakarta").subtract(i, "months").format("YYYY-MM"), 0);
  }
  for (const t of data.tokoBaru) {
    if (!t.dibuatPada) continue;
    const kunci = moment(t.dibuatPada).tz("Asia/Jakarta").format("YYYY-MM");
    if (tokoBaruMap.has(kunci)) {
      tokoBaruMap.set(kunci, (tokoBaruMap.get(kunci) ?? 0) + 1);
    }
  }
  const grafikTokoBaru = Array.from(tokoBaruMap.entries()).map(([k, v]) => ({
    label: moment(`${k}-01`).format("MMM"),
    nilai: v,
  }));

  const stats = [
    { icon: "fa-solid fa-store", label: "Total Toko", nilai: String(data.toko.total), warna: "text-primary" },
    { icon: "fa-solid fa-circle-check", label: "Aktif", nilai: String(data.toko.aktif), warna: "text-accent" },
    { icon: "fa-solid fa-hourglass-half", label: "Trial", nilai: String(data.toko.trial), warna: "text-amber-500" },
    { icon: "fa-solid fa-ban", label: "Suspended", nilai: String(data.toko.suspended), warna: "text-destructive" },
    {
      icon: "fa-solid fa-file-invoice-dollar",
      label: "Tagihan Belum Terbayar",
      nilai: `${data.tagihan.jumlah} inv`,
      sub: formatRupiah(data.tagihan.total),
      warna: "text-secondary",
    },
    {
      icon: "fa-solid fa-money-bill-wave",
      label: "MRR (Langganan Aktif)",
      nilai: formatRupiah(data.mrr.total),
      warna: "text-accent",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Dashboard Platform</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Pantau seluruh toko pelanggan Outlixa.
        </p>
      </div>

      {/* Widget statistik beranimasi */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((s, i) => (
          <WidgetStat key={s.label} {...s} urutan={i} />
        ))}
      </div>

      {/* Grafik */}
      <div className="grid gap-4 lg:grid-cols-2">
        <GrafikBatang
          judul="Pendapatan Terbayar (6 Bulan)"
          data={grafikPendapatan}
          tipe="rupiah"
          warna="#059669"
        />
        <GrafikBatang
          judul="Toko Baru Mendaftar (6 Bulan)"
          data={grafikTokoBaru}
          tipe="angka"
          warna="#6366F1"
          tinggi={260}
        />
      </div>
    </div>
  );
}
