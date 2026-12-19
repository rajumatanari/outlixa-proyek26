import AdminPlatformManager from "@/components/platform/AdminPlatformManager";
import { sesiPlatform } from "@/lib/backend";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pengguna Pengelola" };

export default async function PenggunaPengelolaPage() {
  const sesi = await sesiPlatform("/platform/pengguna");
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">Pengguna Pengelola</h1>
        <p className="mt-1 text-sm text-ink-soft dark:text-ink-faint">
          Kelola akun pengelola SaaS: tambah admin, ubah data, reset password, aktif/nonaktif, atau hapus.
        </p>
      </div>
      <AdminPlatformManager idSaya={sesi.userId} />
    </div>
  );
}
