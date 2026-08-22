import { redirect } from "next/navigation";
import LaporanTransaksi from "@/components/pos/laporan/LaporanTransaksi";
import { requireTenant } from "@/lib/tenant";
import { cekIzin } from "@/lib/menu";

export const dynamic = "force-dynamic";
export const metadata = { title: "Laporan Pembelian" };

export default async function LaporanPembelianPage() {
  const session = await requireTenant();
  const tokoId = session.tokoId as number;
  const boleh = await cekIzin(tokoId, session.grup, "nav_laporan_pembelian", "tampil");
  if (!boleh) redirect("/pos/dashboard");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">Laporan Pembelian</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Pengeluaran harian/bulanan/tahunan + grafik + cetak PDF dengan QR verifikasi.
        </p>
      </div>
      <LaporanTransaksi jenis="pembelian" menuCode="nav_laporan_pembelian" kasir={session.namaLengkap} />
    </div>
  );
}
