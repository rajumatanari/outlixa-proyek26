import MasterSederhana from "@/components/pos/MasterSederhana";
import { sesiPosMenu } from "@/lib/backend";

export const dynamic = "force-dynamic";
export const metadata = { title: "Kategori Barang" };

export default async function KategoriPage() {
  const session = await sesiPosMenu("nav_kategori_barang");
  const izinK = session.izin?.["nav_kategori_barang"];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">Kategori Barang</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Kelompokkan barang agar mudah dicari &amp; dilaporkan.
        </p>
      </div>
      <MasterSederhana
        apiPath="/api/kategori"
        menuCode="nav_kategori_barang"
        judulKolomNama="Nama Kategori"
        bolehSimpan={izinK?.simpan === true}
        bolehUbah={izinK?.ubah === true}
        bolehHapus={izinK?.hapus === true}
      />
    </div>
  );
}
