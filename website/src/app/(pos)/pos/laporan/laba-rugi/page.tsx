import LaporanLabaRugi from "@/components/pos/laporan/LaporanLabaRugi";
import { sesiPosMenu } from "@/lib/backend";

export const dynamic = "force-dynamic";
export const metadata = { title: "Laporan Laba Rugi" };

export default async function LaporanLabaRugiPage() {
  const session = await sesiPosMenu("nav_laporan_laba_rugi");
  const bolehKelolaPengeluaran = session.izin?.["nav_pengeluaran"]?.tampil === true;
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">Laporan Laba Rugi</h1>
        <p className="mt-1 text-sm text-ink-soft dark:text-ink-faint">
          Penjualan bersih, HPP dari snapshot modal, laba kotor/bersih, estimasi persediaan, dan ringkasan
          arus kas periode.
        </p>
      </div>
      <LaporanLabaRugi bolehKelolaPengeluaran={bolehKelolaPengeluaran} />
    </div>
  );
}
