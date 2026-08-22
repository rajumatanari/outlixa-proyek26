import { eq, inArray, sql } from "drizzle-orm";
import moment from "moment-timezone";
import GrafikBatang from "@/components/charts/GrafikBatang";
import WidgetStat from "@/components/dashboard/WidgetStat";
import {
  saasInvoice,
  saasLangganan,
  saasPaket,
  saasToko,
} from "@/drizzle/schema";
import { db } from "@/lib/db";
import { formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function PlatformDashboardPage() {
  const awal6Bulan = moment
    .tz("Asia/Jakarta")
    .subtract(5, "months")
    .startOf("month")
    .toDate();

  const [totalToko, byStatus, invoiceUnpaid, langgananAktif, invoicePaid, tokoRows] =
    await Promise.all([
      db.select({ n: sql<number>`count(*)` }).from(saasToko),
      db
        .select({ status: saasToko.status, n: sql<number>`count(*)` })
        .from(saasToko)
        .groupBy(saasToko.status),
      db
        .select({
          n: sql<number>`count(*)`,
          total: sql<string>`coalesce(sum(${saasInvoice.total}),0)`,
        })
        .from(saasInvoice)
        .where(
          inArray(saasInvoice.status, ["UNPAID", "MENUNGGU_VERIFIKASI", "OVERDUE"]),
        ),
      db
        .select({ total: sql<string>`coalesce(sum(${saasPaket.hargaBulanan}),0)` })
        .from(saasLangganan)
        .innerJoin(saasPaket, eq(saasLangganan.idPaket, saasPaket.id))
        .where(eq(saasLangganan.status, "AKTIF")),
      db
        .select({
          periode: saasInvoice.periode,
          total: sql<string>`coalesce(sum(${saasInvoice.total}),0)`,
        })
        .from(saasInvoice)
        .where(eq(saasInvoice.status, "PAID"))
        .groupBy(saasInvoice.periode),
      db
        .select({ dibuatPada: saasToko.dibuatPada })
        .from(saasToko)
        .where(sql`${saasToko.dibuatPada} >= ${awal6Bulan}`),
    ]);

  const aktif = Number(byStatus.find((s) => s.status === "AKTIF")?.n ?? 0);
  const trial = Number(byStatus.find((s) => s.status === "TRIAL")?.n ?? 0);
  const suspended = Number(byStatus.find((s) => s.status === "SUSPENDED")?.n ?? 0);

  // Grafik pendapatan per bulan (invoice PAID, isi 6 bulan terakhir)
  const pendapatanMap = new Map<string, number>();
  for (let i = 5; i >= 0; i--) {
    pendapatanMap.set(moment.tz("Asia/Jakarta").subtract(i, "months").format("YYYY-MM"), 0);
  }
  for (const r of invoicePaid) {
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
  for (const t of tokoRows) {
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
    { icon: "fa-solid fa-store", label: "Total Toko", nilai: String(totalToko[0]?.n ?? 0), warna: "text-primary" },
    { icon: "fa-solid fa-circle-check", label: "Aktif", nilai: String(aktif), warna: "text-accent" },
    { icon: "fa-solid fa-hourglass-half", label: "Trial", nilai: String(trial), warna: "text-amber-500" },
    { icon: "fa-solid fa-ban", label: "Suspended", nilai: String(suspended), warna: "text-destructive" },
    {
      icon: "fa-solid fa-file-invoice-dollar",
      label: "Tagihan Belum Terbayar",
      nilai: `${invoiceUnpaid[0]?.n ?? 0} inv`,
      sub: formatRupiah(invoiceUnpaid[0]?.total),
      warna: "text-secondary",
    },
    {
      icon: "fa-solid fa-money-bill-wave",
      label: "MRR (Langganan Aktif)",
      nilai: formatRupiah(langgananAktif[0]?.total),
      warna: "text-accent",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Dashboard Platform</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Pantau seluruh toko pelanggan MediaSoft POS Online.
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
