import { redirect } from "next/navigation";
import MasterSederhana from "@/components/pos/MasterSederhana";
import { requireTenant } from "@/lib/tenant";
import { cekIzin } from "@/lib/menu";

export const dynamic = "force-dynamic";
export const metadata = { title: "Satuan" };

export default async function SatuanPage() {
  const session = await requireTenant();
  const tokoId = session.tokoId as number;
  const bolehLihat = await cekIzin(tokoId, session.grup, "nav_satuan", "tampil");
  if (!bolehLihat) redirect("/pos/dashboard");

  const [bolehSimpan, bolehUbah, bolehHapus] = await Promise.all([
    cekIzin(tokoId, session.grup, "nav_satuan", "simpan"),
    cekIzin(tokoId, session.grup, "nav_satuan", "ubah"),
    cekIzin(tokoId, session.grup, "nav_satuan", "hapus"),
  ]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">Satuan</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Kelola satuan ukuran barang (pcs, dus, kg, dll).
        </p>
      </div>
      <MasterSederhana
        apiPath="/api/satuan"
        menuCode="nav_satuan"
        judulKolomNama="Nama Satuan"
        bolehSimpan={bolehSimpan}
        bolehUbah={bolehUbah}
        bolehHapus={bolehHapus}
      />
    </div>
  );
}
