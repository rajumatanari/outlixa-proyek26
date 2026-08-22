import { redirect } from "next/navigation";
import HakAksesMatrix from "@/components/pos/HakAksesMatrix";
import { requireTenant, bolehAksesMenu } from "@/lib/tenant";

export const dynamic = "force-dynamic";

export const metadata = { title: "Hak Akses" };

export default async function HakAksesPage() {
  const session = await requireTenant();
  const boleh = await bolehAksesMenu(
    session.tokoId as number,
    session.grup,
    "nav_hak_akses",
  );
  if (!boleh) redirect("/pos/dashboard");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">Hak Akses</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Atur izin per grup: <b>Tampil</b> (Select), <b>Simpan</b> (Insert),{" "}
          <b>Ubah</b> (Update), dan <b>Hapus</b> (Delete) untuk tiap menu &amp; submenu.
        </p>
      </div>
      <HakAksesMatrix />
    </div>
  );
}
