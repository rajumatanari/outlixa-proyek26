import PenggunaManager from "@/components/pos/pengguna/PenggunaManager";
import { sesiPosMenu } from "@/lib/backend";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pengguna" };

export default async function PenggunaPage() {
  const session = await sesiPosMenu("nav_pengguna");
  const izinP = session.izin?.["nav_pengguna"];
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">Pengguna</h1>
        <p className="mt-1 text-sm text-ink-soft dark:text-ink-faint">
          Kelola akun tim tokomu beserta grup &amp; statusnya.
        </p>
      </div>
      <PenggunaManager
        bolehSimpan={izinP?.simpan === true}
        bolehUbah={izinP?.ubah === true}
        bolehHapus={izinP?.hapus === true}
        sayaId={session.userId}
      />
    </div>
  );
}
