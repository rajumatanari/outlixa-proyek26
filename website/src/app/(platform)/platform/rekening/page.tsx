import RekeningManager from "@/components/platform/RekeningManager";
import { sesiPlatform } from "@/lib/backend";

export const dynamic = "force-dynamic";
export const metadata = { title: "Rekening Pembayaran" };

export default async function PlatformPage() {
  await sesiPlatform("/platform/rekening");
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">Rekening Pembayaran</h1>
        <p className="mt-1 text-sm text-ink-soft dark:text-ink-faint">
          Rekening tujuan transfer yang tampil di halaman billing toko.
        </p>
      </div>
      <RekeningManager />
    </div>
  );
}
