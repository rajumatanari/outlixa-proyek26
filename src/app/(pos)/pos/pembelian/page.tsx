import { redirect } from "next/navigation";
import PembelianManager from "@/components/pos/pembelian/PembelianManager";
import { requireTenant } from "@/lib/tenant";
import { cekIzin } from "@/lib/menu";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pembelian" };

export default async function PembelianPage() {
  const session = await requireTenant();
  const bolehLihat = await cekIzin(
    session.tokoId as number,
    session.grup,
    "nav_pembelian",
    "tampil",
  );
  if (!bolehLihat) redirect("/pos/dashboard");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">Pembelian</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Belanja stok dari supplier — stok bertambah &amp; harga modal ter-update otomatis.
        </p>
      </div>
      <PembelianManager />
    </div>
  );
}
