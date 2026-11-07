import TokoManager from "@/components/platform/TokoManager";
import { sesiPlatform } from "@/lib/backend";

export const dynamic = "force-dynamic";
export const metadata = { title: "Manajemen Toko" };

export default async function PlatformPage() {
  await sesiPlatform("/platform/toko");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">Manajemen Toko</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Kelola setiap toko pelanggan dari satu tempat: aktifkan/jeda (suspend), lihat jumlah
          pengguna &amp; status, serta buat invoice manual per periode.
        </p>
      </div>
      <TokoManager />
    </div>
  );
}
