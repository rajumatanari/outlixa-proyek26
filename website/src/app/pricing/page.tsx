import Link from "next/link";
import GlassCard from "@/components/ui/GlassCard";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { apiGetPublik } from "@/lib/backend";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Harga & Paket Langganan",
  description:
    "Pilih paket langganan Outlixa — Basic, Pro, Business. Semua paket termasuk trial gratis.",
};

interface PaketPublik {
  id: number;
  kodePaket: string;
  namaPaket: string;
  hargaBulanan: string;
  fitur: string[] | null;
}

function rupiah(nilai: string): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(parseFloat(nilai));
}

export default async function PricingPage() {
  // Publik via backend (#/api/paket, aktif + urutan) — frontend tanpa akses DB.
  const paket = (await apiGetPublik<PaketPublik[]>("/api/paket")) ?? [];

  return (
    <div className="min-h-screen bg-mesh-gradient bg-slate-50 dark:bg-slate-950">
      <header className="border-b border-white/20 bg-white/50 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/60">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
              <i className="fa-solid fa-cart-shopping" aria-hidden="true" />
            </span>
            <span className="font-heading text-lg font-bold">
              Outlixa
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link href="/register" className="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark">
              Coba Gratis
            </Link>
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <h1 className="text-center font-heading text-4xl font-bold">
          Harga Transparan, Tanpa Kejutan
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-center text-slate-500 dark:text-slate-400">
          Bayar bulanan per toko. Mulai dengan trial gratis 14 hari.
        </p>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {paket.map((p) => {
            const unggulan = p.kodePaket === "PRO";
            return (
              <GlassCard
                key={p.id}
                hover
                className={`relative p-7 ${
                  unggulan ? "ring-2 ring-primary" : ""
                }`}
              >
                {unggulan && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-xs font-bold text-white shadow-lg">
                    Paling Populer
                  </span>
                )}
                <h2 className="font-heading text-xl font-bold">{p.namaPaket}</h2>
                <p className="mt-3">
                  <span className="font-heading text-3xl font-bold text-primary">
                    {rupiah(p.hargaBulanan)}
                  </span>
                  <span className="text-sm text-slate-500 dark:text-slate-400"> /bulan</span>
                </p>
                <ul className="mt-6 space-y-2.5 text-sm">
                  {(Array.isArray(p.fitur) ? p.fitur : []).map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <i className="fa-solid fa-circle-check mt-0.5 text-accent" aria-hidden="true" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/register"
                  className={`mt-7 block rounded-xl py-3 text-center text-sm font-semibold transition ${
                    unggulan
                      ? "bg-primary text-white shadow-lg shadow-primary/30 hover:bg-primary-dark"
                      : "border border-primary/40 text-primary hover:bg-primary/10"
                  }`}
                >
                  Pilih {p.namaPaket}
                </Link>
              </GlassCard>
            );
          })}
        </div>
      </main>
    </div>
  );
}
