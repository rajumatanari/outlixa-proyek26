import PaketManager from "@/components/platform/PaketManager";
import { sesiPlatform } from "@/lib/backend";

export const dynamic = "force-dynamic";
export const metadata = { title: "Paket Langganan" };

export default async function PlatformPage() {
  await sesiPlatform("/platform/paket");
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">Paket Langganan</h1>
        <p className="mt-1 text-sm text-ink-soft dark:text-ink-faint">
          Atur harga, batas, fitur, dan status aktif tiap paket.
        </p>
      </div>
      <PaketManager />
    </div>
  );
}
