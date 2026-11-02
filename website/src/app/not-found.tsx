import Link from "next/link";
import GlassCard from "@/components/ui/GlassCard";

export const metadata = { title: "404 - Halaman Tidak Ditemukan" };

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-mesh-gradient bg-slate-50 px-4 dark:bg-slate-950">
      <GlassCard className="animate__animated animate__fadeInUp max-w-lg p-10 text-center">
        <span className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
          <i className="fa-solid fa-map-signs text-3xl text-primary" aria-hidden="true" />
        </span>
        <h1 className="font-heading text-6xl font-bold text-primary">404</h1>
        <h2 className="mt-2 font-heading text-xl font-semibold text-slate-800 dark:text-slate-100">
          Halaman Tidak Ditemukan
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          Sepertinya halaman yang kamu cari sudah dipindahkan, dihapus, atau
          alamatnya salah ketik.
        </p>
        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/pos/dashboard"
            className="w-full rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-dark sm:w-auto"
          >
            <i className="fa-solid fa-gauge-high mr-2" aria-hidden="true" />
            Ke Dashboard
          </Link>
          <Link
            href="/"
            className="w-full rounded-xl border border-white/25 bg-white/50 px-6 py-3 text-sm font-semibold backdrop-blur-xl transition hover:bg-white/70 dark:border-white/10 dark:bg-white/5 sm:w-auto"
          >
            <i className="fa-solid fa-house mr-2" aria-hidden="true" />
            Beranda
          </Link>
        </div>
      </GlassCard>
    </div>
  );
}
