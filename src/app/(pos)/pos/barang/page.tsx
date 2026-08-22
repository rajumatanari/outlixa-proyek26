import { redirect } from "next/navigation";
import BarangManager from "@/components/pos/barang/BarangManager";
import { requireTenant } from "@/lib/tenant";
import { cekIzin } from "@/lib/menu";

export const dynamic = "force-dynamic";
export const metadata = { title: "Barang" };

export default async function BarangPage() {
  const session = await requireTenant();
  const tokoId = session.tokoId as number;
  const bolehLihat = await cekIzin(tokoId, session.grup, "nav_barang", "tampil");
  if (!bolehLihat) redirect("/pos/dashboard");

  const [bolehSimpan, bolehUbah, bolehHapus] = await Promise.all([
    cekIzin(tokoId, session.grup, "nav_barang", "simpan"),
    cekIzin(tokoId, session.grup, "nav_barang", "ubah"),
    cekIzin(tokoId, session.grup, "nav_barang", "hapus"),
  ]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">Barang</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Master barang toko — kode otomatis, foto terkompresi otomatis.
        </p>
      </div>
      <BarangManager
        bolehSimpan={bolehSimpan}
        bolehUbah={bolehUbah}
        bolehHapus={bolehHapus}
      />
    </div>
  );
}
