import PenjualanTabs from "@/components/pos/penjualan/PenjualanTabs";
import GantiShiftCard from "@/components/pos/laporan/GantiShiftCard";
import { sesiPosMenu } from "@/lib/backend";

export const dynamic = "force-dynamic";
export const metadata = { title: "Penjualan" };

export default async function PenjualanPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  const session = await sesiPosMenu("nav_penjualan");
  const bolehHapus = session.izin?.["nav_hapus_penjualan"]?.hapus === true;
  const namaToko = session.toko?.namaToko ?? "STRONEX";
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold">Penjualan</h1>
          <p className="mt-1 text-sm text-ink-soft dark:text-ink-faint">
            Kasir cepat — klik barang, atur diskon, bayar, cetak struk.
          </p>
        </div>
        <GantiShiftCard kasir={session.namaLengkap} namaToko={namaToko} />
      </div>
      <PenjualanTabs
        namaToko={namaToko}
        kasir={session.namaLengkap}
        bolehHapus={bolehHapus}
        tabAwal={tab === "riwayat" ? "riwayat" : "kasir"}
      />
    </div>
  );
}
