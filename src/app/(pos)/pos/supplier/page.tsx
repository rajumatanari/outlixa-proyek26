import { redirect } from "next/navigation";
import SupplierManager from "@/components/pos/supplier/SupplierManager";
import { requireTenant } from "@/lib/tenant";
import { cekIzin } from "@/lib/menu";

export const dynamic = "force-dynamic";
export const metadata = { title: "Supplier" };

export default async function SupplierPage() {
  const session = await requireTenant();
  const tokoId = session.tokoId as number;
  const bolehLihat = await cekIzin(tokoId, session.grup, "nav_supplier", "tampil");
  if (!bolehLihat) redirect("/pos/dashboard");

  const [bolehSimpan, bolehUbah, bolehHapus] = await Promise.all([
    cekIzin(tokoId, session.grup, "nav_supplier", "simpan"),
    cekIzin(tokoId, session.grup, "nav_supplier", "ubah"),
    cekIzin(tokoId, session.grup, "nav_supplier", "hapus"),
  ]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">Supplier</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Data pemasok barang untuk transaksi pembelian.
        </p>
      </div>
      <SupplierManager
        bolehSimpan={bolehSimpan}
        bolehUbah={bolehUbah}
        bolehHapus={bolehHapus}
      />
    </div>
  );
}
