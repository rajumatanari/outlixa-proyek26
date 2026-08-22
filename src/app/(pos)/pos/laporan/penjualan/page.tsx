import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import LaporanTransaksi from "@/components/pos/laporan/LaporanTransaksi";
import { db } from "@/lib/db";
import { mediasoftIdentitas } from "@/drizzle/schema";
import { requireTenant } from "@/lib/tenant";
import { cekIzin } from "@/lib/menu";

export const dynamic = "force-dynamic";
export const metadata = { title: "Laporan Penjualan" };

export default async function LaporanPenjualanPage() {
  const session = await requireTenant();
  const tokoId = session.tokoId as number;
  const boleh = await cekIzin(tokoId, session.grup, "nav_laporan_penjualan", "tampil");
  if (!boleh) redirect("/pos/dashboard");

  const identitas = (
    await db
      .select({ alamat: mediasoftIdentitas.alamattoko, telp: mediasoftIdentitas.nomortelptoko })
      .from(mediasoftIdentitas)
      .where(eq(mediasoftIdentitas.idToko, tokoId))
  )[0];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">Laporan Penjualan</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Pemasukan harian/bulanan/tahunan + grafik + cetak PDF dengan QR verifikasi.
        </p>
      </div>
      <LaporanTransaksi jenis="penjualan" menuCode="nav_laporan_penjualan" kasir={session.namaLengkap} />
    </div>
  );
}
