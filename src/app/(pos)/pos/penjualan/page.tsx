import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import PenjualanTabs from "@/components/pos/penjualan/PenjualanTabs";
import GantiShiftCard from "@/components/pos/laporan/GantiShiftCard";
import { db } from "@/lib/db";
import { saasToko } from "@/drizzle/schema";
import { requireTenant } from "@/lib/tenant";
import { cekIzin } from "@/lib/menu";

export const dynamic = "force-dynamic";
export const metadata = { title: "Penjualan" };

export default async function PenjualanPage() {
  const session = await requireTenant();
  const tokoId = session.tokoId as number;
  const bolehLihat = await cekIzin(tokoId, session.grup, "nav_penjualan", "tampil");
  if (!bolehLihat) redirect("/pos/dashboard");

  const [bolehHapus, toko] = await Promise.all([
    cekIzin(tokoId, session.grup, "nav_hapus_penjualan", "hapus"),
    db.select({ namaToko: saasToko.namaToko }).from(saasToko).where(eq(saasToko.id, tokoId)),
  ]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold">Penjualan</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Kasir cepat — klik barang, atur diskon, bayar, cetak struk.
          </p>
        </div>
        <GantiShiftCard
          kasir={session.namaLengkap}
          namaToko={toko[0]?.namaToko ?? "MediaSoft POS"}
        />
      </div>
      <PenjualanTabs
        namaToko={toko[0]?.namaToko ?? "MediaSoft POS"}
        kasir={session.namaLengkap}
        bolehHapus={bolehHapus}
      />
    </div>
  );
}
