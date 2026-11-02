import LaporanTransaksi from "@/components/pos/laporan/LaporanTransaksi";
import { sesiPosMenu } from "@/lib/backend";

export const dynamic = "force-dynamic";
export const metadata = { title: "Laporan Penjualan" };

export default async function LaporanPenjualanPage() {
  const session = await sesiPosMenu("nav_laporan_penjualan");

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
