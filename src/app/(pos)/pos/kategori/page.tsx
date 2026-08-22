import { redirect } from "next/navigation";
import MasterSederhana from "@/components/pos/MasterSederhana";
import { requireTenant } from "@/lib/tenant";
import { cekIzin } from "@/lib/menu";

export const dynamic = "force-dynamic";
export const metadata = { title: "Kategori Barang" };

export default async function KategoriPage() {
  const session = await requireTenant();
  const tokoId = session.tokoId as number;
  const bolehLihat = await cekIzin(tokoId, session.grup, "nav_kategori_barang", "tampil");
  if (!bolehLihat) redirect("/pos/dashboard");

  const [bolehSimpan, bolehUbah, bolehHapus] = await Promise.all([
    cekIzin(tokoId, session.grup, "nav_kategori_barang", "simpan"),
    cekIzin(tokoId, session.grup, "nav_kategori_barang", "ubah"),
    cekIzin(tokoId, session.grup, "nav_kategori_barang", "hapus"),
  ]);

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
        bolehSimpan={bolehSimpan}
        bolehUbah={bolehUbah}
        bolehHapus={bolehHapus}
      />
    </div>
  );
}
