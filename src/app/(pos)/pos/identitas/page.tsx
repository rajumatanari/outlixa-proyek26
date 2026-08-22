import { redirect } from "next/navigation";
import IdentitasForm from "./IdentitasForm";
import { requireTenant } from "@/lib/tenant";
import { cekIzin } from "@/lib/menu";

export const dynamic = "force-dynamic";
export const metadata = { title: "Identitas Toko" };

export default async function IdentitasPage() {
  const session = await requireTenant();
  const bolehLihat = await cekIzin(session.tokoId as number, session.grup, "nav_identitas", "tampil");
  if (!bolehLihat) redirect("/pos/dashboard");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">Identitas Toko</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Dipakai pada kop struk &amp; laporan cetak.
        </p>
      </div>
      <IdentitasForm />
    </div>
  );
}
