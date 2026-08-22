import { and, eq, gte, sql } from "drizzle-orm";
import moment from "moment-timezone";
import GlassCard from "@/components/ui/GlassCard";
import GrafikBatang from "@/components/charts/GrafikBatang";
import WidgetStat from "@/components/dashboard/WidgetStat";
import {
  mediasoftBarang,
  mediasoftPenjualan,
  mediasoftPengguna,
} from "@/drizzle/schema";
import { db } from "@/lib/db";
import { requireTenant } from "@/lib/tenant";
import { formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await requireTenant();
  const tokoId = session.tokoId;
  if (!tokoId) return null;

  const hariIni = moment.tz("Asia/Jakarta").startOf("day").toDate();
  const awalBulan = moment.tz("Asia/Jakarta").startOf("month").toDate();
  const awal12Bulan = moment
    .tz("Asia/Jakarta")
    .subtract(11, "months")
    .startOf("month")
    .toDate();

  const [barang, pengguna, jualHariIni, omzetBulan, jual12Bulan] =
    await Promise.all([
      db
        .select({ n: sql<number>`count(*)` })
        .from(mediasoftBarang)
        .where(eq(mediasoftBarang.idToko, tokoId)),
      db
        .select({ n: sql<number>`count(*)` })
        .from(mediasoftPengguna)
        .where(eq(mediasoftPengguna.idToko, tokoId)),
      db
        .select({
          n: sql<number>`count(*)`,
          total: sql<string>`coalesce(sum(${mediasoftPenjualan.subTotal}),0)`,
        })
        .from(mediasoftPenjualan)
        .where(
          and(
            eq(mediasoftPenjualan.idToko, tokoId),
            gte(mediasoftPenjualan.tglWktTransaksi, hariIni),
          ),
        ),
      db
        .select({
          total: sql<string>`coalesce(sum(${mediasoftPenjualan.subTotal}),0)`,
        })
        .from(mediasoftPenjualan)
        .where(
          and(
            eq(mediasoftPenjualan.idToko, tokoId),
            gte(mediasoftPenjualan.tglWktTransaksi, awalBulan),
          ),
        ),
      db
        .select({
          tgl: mediasoftPenjualan.tglWktTransaksi,
          total: mediasoftPenjualan.subTotal,
        })
        .from(mediasoftPenjualan)
        .where(
          and(
            eq(mediasoftPenjualan.idToko, tokoId),
            gte(mediasoftPenjualan.tglWktTransaksi, awal12Bulan),
          ),
        ),
    ]);

  // Agregasi penjualan per bulan (12 bulan terakhir)
  const perBulan = new Map<string, number>();
  for (let i = 11; i >= 0; i--) {
    const m = moment.tz("Asia/Jakarta").subtract(i, "months");
    perBulan.set(m.format("YYYY-MM"), 0);
  }
  for (const row of jual12Bulan) {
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
      nilai: String(barang[0]?.n ?? 0),
      warna: "text-primary",
    },
    {
      icon: "fa-solid fa-cart-shopping",
      label: "Transaksi Hari Ini",
      nilai: `${jualHariIni[0]?.n ?? 0}`,
      sub: `Nilai ${formatRupiah(jualHariIni[0]?.total)}`,
      warna: "text-accent",
    },
    {
      icon: "fa-solid fa-sack-dollar",
      label: "Omzet Bulan Ini",
      nilai: formatRupiah(omzetBulan[0]?.total),
      warna: "text-amber-500",
    },
    {
      icon: "fa-solid fa-users",
      label: "Pengguna Toko",
      nilai: String(pengguna[0]?.n ?? 0),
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
