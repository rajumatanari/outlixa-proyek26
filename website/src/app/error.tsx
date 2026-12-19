"use client";

import Link from "next/link";
import GlassButton from "@/components/ui/GlassButton";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="stronex-mesh flex min-h-[70vh] items-center justify-center px-4 py-16 font-pv">
      <div className="w-full max-w-lg rounded-[45px] border border-pv-ink bg-white p-9 text-center shadow-pv sm:p-11">
        <span className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-pv-ink text-pv-lime">
          <i className="fa-solid fa-triangle-exclamation text-3xl" aria-hidden="true" />
        </span>
        <h1 className="font-heading text-[24px] font-medium text-pv-ink">Ups, terjadi kesalahan!</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-pv-ink/70">
          Ada gangguan saat memuat halaman ini. Coba lagi, dan jika masih berlanjut hubungi tim STRONEX.
        </p>
        {error.digest && <p className="mt-2 font-data text-xs text-pv-ink/45">Ref: {error.digest}</p>}
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <GlassButton ikon="fa-solid fa-rotate-right" onClick={reset}>
            Coba Lagi
          </GlassButton>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-[14px] border border-pv-ink px-4 py-2.5 text-sm font-semibold text-pv-ink transition-colors hover:bg-pv-mist"
          >
            <i className="fa-solid fa-house" aria-hidden="true" />
            Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
