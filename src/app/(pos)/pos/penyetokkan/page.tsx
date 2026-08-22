import { redirect } from "next/navigation";
import PenyetokkanManager from "@/components/pos/penyetokkan/PenyetokkanManager";
import { requireTenant } from "@/lib/tenant";
import { cekIzin } from "@/lib/menu";

export const dynamic = "force-dynamic";
export const metadata = { title: "Penyetokan" };

export default async function PenyetokkanPage() {
  const session = await requireTenant();
  const bolehLihat = await cekIzin(
    session.tokoId as number,
    session.grup,
    "nav_barang",
    "tampil",
  );
  if (!bolehLihat) redirect("/pos/dashboard");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">Penyetokan</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Catat barang masuk manual — stok tersisa &amp; total tercatat per sesi nyetok.
        </p>
      </div>
      <PenyetokkanManager />
    </div>
  );
}
