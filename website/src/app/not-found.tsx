import Link from "next/link";
import StronexLogo from "@/components/brand/StronexLogo";

export const metadata = { title: "404 — Halaman Tidak Ditemukan" };

export default function NotFound() {
  return (
    <div className="stronex-mesh flex min-h-screen flex-col items-center justify-center px-4 py-16 font-pv">
      <StronexLogo href="/" size="lg" className="mb-10" />
      <div className="w-full max-w-lg rounded-[45px] border border-pv-ink bg-white p-9 text-center shadow-pv sm:p-11">
        <span className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-pv-lime text-pv-ink">
          <i className="fa-solid fa-map-signs text-3xl" aria-hidden="true" />
        </span>
        <p className="font-heading text-[64px] font-medium leading-none tracking-tight text-pv-ink">404</p>
        <h1 className="mt-3 text-[22px] font-medium text-pv-ink">Halaman tidak ditemukan</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-pv-ink/70">
          Sepertinya halaman yang kamu cari sudah dipindahkan, dihapus, atau alamatnya salah ketik.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/pos/dashboard"
            className="inline-flex w-full items-center justify-center gap-2 rounded-[14px] bg-pv-ink px-6 py-3.5 text-sm font-medium text-white transition-transform hover:-translate-y-0.5 sm:w-auto"
          >
            <i className="fa-solid fa-gauge-high text-pv-lime" aria-hidden="true" />
            Ke Dashboard
          </Link>
          <Link
            href="/"
            className="inline-flex w-full items-center justify-center gap-2 rounded-[14px] border border-pv-ink px-6 py-3.5 text-sm font-medium text-pv-ink transition-colors hover:bg-pv-mist sm:w-auto"
          >
            <i className="fa-solid fa-house" aria-hidden="true" />
            Beranda
          </Link>
        </div>
      </div>
      <p className="mt-8 text-xs font-medium text-pv-ink/50">STRONEX · ROOT SQUAD</p>
    </div>
  );
}
