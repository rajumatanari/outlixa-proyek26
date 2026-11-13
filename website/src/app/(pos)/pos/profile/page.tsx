import IdentitasForm from "../identitas/IdentitasForm";
import GlassCard from "@/components/ui/GlassCard";
import { sesiPosMenu } from "@/lib/backend";

export const dynamic = "force-dynamic";
export const metadata = { title: "Profil" };

export default async function ProfilePage() {
  const s = await sesiPosMenu("nav_profile");

  const akun: Array<[string, string]> = [
    ["Nama Lengkap", s.namaLengkap],
    ["Nama Pengguna", s.namaPengguna],
    ["Email", s.email],
    ["Grup", s.grup],
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">Profil</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Kelola akun Anda &amp; data profil toko.
        </p>
      </div>

      <section className="grid gap-5 lg:grid-cols-2">
        <div>
          <h2 className="font-heading text-base font-bold">Akun Saya</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Data akun dikelola pada menu Pengguna.
          </p>
          <GlassCard className="mt-3 p-5">
            <dl className="grid gap-3 sm:grid-cols-2">
              {akun.map(([label, nilai]) => (
                <div key={label}>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    {label}
                  </dt>
                  <dd className="mt-1 break-all text-sm font-medium">{nilai || "-"}</dd>
                </div>
              ))}
            </dl>
          </GlassCard>
        </div>

        <div>
          <h2 className="font-heading text-base font-bold">Profil Toko</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Dipakai pada kop struk &amp; laporan cetak.
          </p>
          <div className="mt-3">
            <IdentitasForm />
          </div>
        </div>
      </section>
    </div>
  );
}
