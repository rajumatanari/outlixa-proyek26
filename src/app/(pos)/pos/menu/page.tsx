import { redirect } from "next/navigation";
import MenuManager from "@/components/pos/MenuManager";
import { requireTenant } from "@/lib/tenant";
import { cekIzin } from "@/lib/menu";

export const dynamic = "force-dynamic";

export const metadata = { title: "Manajemen Menu" };

export default async function MenuPage() {
  const session = await requireTenant();
  const tokoId = session.tokoId as number;

  const bolehLihat = await cekIzin(tokoId, session.grup, "nav_menu", "tampil");
  if (!bolehLihat) redirect("/pos/dashboard");

  const bolehUbah = await cekIzin(tokoId, session.grup, "nav_menu", "ubah");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">Manajemen Menu</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Menu &amp; submenu sidebar diambil dari database. Kamu hanya bisa{" "}
          <b>mengubah</b> isi menu dan <b>menyusun ulang</b> urutannya.
        </p>
      </div>
      <MenuManager bolehUbah={bolehUbah} />
    </div>
  );
}
