import { redirect } from "next/navigation";
import PenggunaManager from "@/components/pos/pengguna/PenggunaManager";
import { requireTenant } from "@/lib/tenant";
import { cekIzin } from "@/lib/menu";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pengguna" };

export default async function PenggunaPage() {
  const session = await requireTenant();
  const tokoId = session.tokoId as number;
  const bolehLihat = await cekIzin(tokoId, session.grup, "nav_pengguna", "tampil");
  if (!bolehLihat) redirect("/pos/dashboard");

  const [bolehSimpan, bolehUbah, bolehHapus] = await Promise.all([
    cekIzin(tokoId, session.grup, "nav_pengguna", "simpan"),
    cekIzin(tokoId, session.grup, "nav_pengguna", "ubah"),
    cekIzin(tokoId, session.grup, "nav_pengguna", "hapus"),
  ]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">Pengguna</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Kelola akun tim tokomu beserta grup &amp; statusnya.
        </p>
      </div>
      <PenggunaManager bolehSimpan={bolehSimpan} bolehUbah={bolehUbah} bolehHapus={bolehHapus} />
    </div>
  );
}
