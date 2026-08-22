import { redirect } from "next/navigation";
import SettingHargaManager from "@/components/pos/setting-harga/SettingHargaManager";
import { requireTenant } from "@/lib/tenant";
import { cekIzin } from "@/lib/menu";

export const dynamic = "force-dynamic";
export const metadata = { title: "Setting Harga" };

export default async function SettingHargaPage() {
  const session = await requireTenant();
  const tokoId = session.tokoId as number;
  const bolehLihat = await cekIzin(tokoId, session.grup, "nav_setting_harga", "tampil");
  if (!bolehLihat) redirect("/pos/dashboard");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">Setting Harga</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Atur harga jual per barang — draft dulu, terapkan saat siap.
        </p>
      </div>
      <SettingHargaManager />
    </div>
  );
}
