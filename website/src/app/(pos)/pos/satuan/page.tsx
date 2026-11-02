import MasterSederhana from "@/components/pos/MasterSederhana";
import { sesiPosMenu } from "@/lib/backend";

export const dynamic = "force-dynamic";
export const metadata = { title: "Satuan" };

export default async function SatuanPage() {
  const session = await sesiPosMenu("nav_satuan");
  const izinS = session.izin?.["nav_satuan"];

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
        bolehSimpan={izinS?.simpan === true}
        bolehUbah={izinS?.ubah === true}
        bolehHapus={izinS?.hapus === true}
      />
    </div>
  );
}
