"use client";

import GlassButton from "@/components/ui/GlassButton";
import GlassCard from "@/components/ui/GlassCard";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-mesh-gradient bg-slate-50 px-4 dark:bg-slate-950">
      <GlassCard className="max-w-lg p-10 text-center">
        <span className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-destructive/10">
          <i className="fa-solid fa-bug text-3xl text-destructive" aria-hidden="true" />
        </span>
        <h1 className="font-heading text-2xl font-bold">Ups, Terjadi Kesalahan!</h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          Ada gangguan saat memuat halaman ini. Coba lagi, dan jika masih
          berlanjut hubungi tim MediaSoft.
        </p>
        {error.digest && (
          <p className="mt-2 font-data text-xs text-slate-400">Ref: {error.digest}</p>
        )}
        <div className="mt-6 flex justify-center gap-3">
          <GlassButton ikon="fa-solid fa-rotate-right" onClick={reset}>
            Coba Lagi
          </GlassButton>
          <GlassButton varian="ghost" ikon="fa-solid fa-house" onClick={() => (window.location.href = "/")}>
            Beranda
          </GlassButton>
        </div>
      </GlassCard>
    </div>
  );
}
