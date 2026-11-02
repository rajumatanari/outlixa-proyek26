import SupplierManager from "@/components/pos/supplier/SupplierManager";
import { sesiPosMenu } from "@/lib/backend";

export const dynamic = "force-dynamic";
export const metadata = { title: "Supplier" };

export default async function SupplierPage() {
  const session = await sesiPosMenu("nav_supplier");
  const izinS = session.izin?.["nav_supplier"];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">Supplier</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Data pemasok barang untuk transaksi pembelian.
        </p>
      </div>
      <SupplierManager
        bolehSimpan={izinS?.simpan === true}
        bolehUbah={izinS?.ubah === true}
        bolehHapus={izinS?.hapus === true}
      />
    </div>
  );
}
