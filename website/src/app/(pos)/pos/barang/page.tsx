import BarangManager from "@/components/pos/barang/BarangManager";
import { sesiPosMenu } from "@/lib/backend";

export const dynamic = "force-dynamic";
export const metadata = { title: "Barang" };

export default async function BarangPage() {
  const session = await sesiPosMenu("nav_barang");
  const izinB = session.izin?.["nav_barang"];
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">Barang</h1>
        <p className="mt-1 text-sm text-ink-soft dark:text-ink-faint">
          Master barang toko — kode diketik/di-scan dari barcode/QR, harga jual dari Setting Harga, harga
          modal dari pembelian supplier, foto terkompresi otomatis.
        </p>
      </div>
      <BarangManager
        bolehSimpan={izinB?.simpan === true}
        bolehUbah={izinB?.ubah === true}
        bolehHapus={izinB?.hapus === true}
      />
    </div>
  );
}
