import TokoManager from "@/components/platform/TokoManager";
import { sesiPlatform } from "@/lib/backend";

export const dynamic = "force-dynamic";
export const metadata = { title: "Kelola Toko" };

export default async function PlatformPage() {
  await sesiPlatform("/platform/toko");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">Kelola Toko</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Daftar seluruh toko pelanggan — suspend/aktifkan &amp; generate invoice manual.</p>
      </div>
      <TokoManager />
    </div>
  );
}
