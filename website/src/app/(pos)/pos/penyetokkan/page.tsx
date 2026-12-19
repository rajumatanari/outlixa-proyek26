import PenyetokkanManager from "@/components/pos/penyetokkan/PenyetokkanManager";
import { sesiPosMenu } from "@/lib/backend";

export const dynamic = "force-dynamic";
export const metadata = { title: "Penyetokan" };

export default async function PenyetokkanPage() {
  await sesiPosMenu("nav_penyetokkan");
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">Penyetokan</h1>
        <p className="mt-1 text-sm text-ink-soft dark:text-ink-faint">
          Catat barang masuk manual — stok tersisa &amp; total tercatat per sesi nyetok.
        </p>
      </div>
      <PenyetokkanManager />
    </div>
  );
}
