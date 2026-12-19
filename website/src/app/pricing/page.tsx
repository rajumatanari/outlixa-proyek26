import Link from "next/link";
import PvNav from "@/components/marketing/positivus/PvNav";
import PvFooter from "@/components/marketing/positivus/PvFooter";
import PvTextReveal from "@/components/marketing/positivus/PvTextReveal";
import PvMotionCard from "@/components/marketing/positivus/PvMotionCard";
import { PvCtaArt } from "@/components/marketing/positivus/PvIllustrations";
import { apiGetPublik } from "@/lib/backend";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Harga & Paket Langganan",
  description:
    "Pilih paket langganan STRONEX. Semua paket termasuk trial gratis 14 hari untuk toko, kafe, dan bisnis multi-outlet.",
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

const TERMASUK = [
  { ikon: "fa-store", label: "Multi-outlet dalam satu akun" },
  { ikon: "fa-user-shield", label: "Hak akses pengguna per peran" },
  { ikon: "fa-chart-line", label: "Laporan penjualan & keuangan" },
  { ikon: "fa-cloud", label: "Akses berbasis cloud" },
];

export default async function PricingPage() {
  const paket = (await apiGetPublik<PaketPublik[]>("/api/paket")) ?? [];

  return (
    <div className="pv-home min-h-screen overflow-x-clip">
      <noscript>
        <style>{`[data-pv-reveal]{opacity:1!important;transform:none!important}`}</style>
      </noscript>
      <PvNav />

      <main>
        <section className="pv-container pb-10 pt-12 sm:pt-16">
          <PvTextReveal
            as="h1"
            immediate
            stagger={0.075}
            className="max-w-[820px] text-[38px] font-medium leading-[1.1] tracking-tight sm:text-[48px] lg:text-[56px]"
          >
            <span className="pv-chip">Harga</span> Harga transparan,{" "}
            <span className="pv-highlight">tanpa kejutan.</span>
          </PvTextReveal>
          <PvTextReveal
            as="p"
            immediate
            delay={0.35}
            stagger={0.015}
            className="mt-6 max-w-[560px] text-[16px] leading-relaxed text-pv-ink/80 sm:text-[18px]"
          >
            Bayar bulanan per toko. Mulai dengan trial gratis 14 hari — tanpa kartu kredit.
          </PvTextReveal>
        </section>

        <section className="pv-container pb-16 pt-4 sm:pb-20">
          {paket.length === 0 ? (
            <PvMotionCard className="mx-auto max-w-md rounded-[45px] border border-dashed border-pv-ink/40 bg-pv-mist p-10 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-pv-lime text-pv-ink">
                <i className="fa-solid fa-box-open text-xl" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-[20px] font-medium">Paket belum tersedia</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-pv-ink/70">
                Daftar sekarang untuk memulai trial, atau cek kembali nanti.
              </p>
              <Link
                href="/register"
                className="mt-6 inline-flex items-center gap-3 rounded-[14px] bg-pv-ink px-6 py-3.5 text-[15px] font-medium text-white transition-transform hover:-translate-y-0.5"
              >
                Mulai gratis
                <i className="fa-solid fa-arrow-right text-sm text-pv-lime" aria-hidden="true" />
              </Link>
            </PvMotionCard>
          ) : (
            <div className="grid gap-6 md:grid-cols-3 lg:gap-8">
              {paket.map((p, index) => {
                const unggulan = p.kodePaket === "PRO";
                return (
                  <PvMotionCard
                    key={p.id}
                    delay={index * 80}
                    className={`relative flex h-full flex-col rounded-[45px] border border-pv-ink p-7 shadow-pv sm:p-8 ${
                      unggulan ? "bg-pv-lime" : "bg-white"
                    }`}
                  >
                    {unggulan && (
                      <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-pv-ink px-3.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-pv-lime">
                        Paling Populer
                      </span>
                    )}
                    <h2 className="text-[20px] font-medium leading-tight sm:text-[22px]">{p.namaPaket}</h2>
                    <p className="mt-4">
                      <span className="text-[34px] font-medium leading-none tracking-tight">
                        {rupiah(p.hargaBulanan)}
                      </span>
                      <span className="text-[15px] text-pv-ink/65"> /bulan</span>
                    </p>
                    <div className="my-5 h-px w-full bg-pv-ink/20" />
                    <ul className="flex-1 space-y-2.5">
                      {(Array.isArray(p.fitur) ? p.fitur : []).map((f) => (
                        <li key={f} className="flex items-start gap-2.5 text-[14px] leading-relaxed text-pv-ink/80">
                          <i className="fa-solid fa-check mt-0.5 text-[12px] text-pv-ink" aria-hidden="true" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                    <Link
                      href="/register"
                      className={`mt-7 block rounded-[14px] py-3.5 text-center text-[15px] font-medium transition-transform hover:-translate-y-0.5 ${
                        unggulan
                          ? "bg-pv-ink text-white"
                          : "border border-pv-ink text-pv-ink hover:bg-pv-mist"
                      }`}
                    >
                      Pilih {p.namaPaket}
                    </Link>
                  </PvMotionCard>
                );
              })}
            </div>
          )}
        </section>

        <section className="pv-container py-14 sm:py-20">
          <div className="rounded-[45px] bg-pv-ink p-7 text-white sm:p-10 lg:p-14">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <PvTextReveal
                as="h2"
                className="max-w-[560px] text-[26px] font-medium leading-tight tracking-tight sm:text-[32px]"
              >
                Yang sudah termasuk di setiap paket
              </PvTextReveal>
              <p className="max-w-[380px] text-[15px] leading-relaxed text-white/70 sm:text-[16px]">
                Rincian fitur tiap paket mengikuti data paket yang aktif di platform.
              </p>
            </div>

            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {TERMASUK.map((t) => (
                <div
                  key={t.label}
                  className="flex items-center gap-3 rounded-[18px] border border-white/20 bg-white/5 p-4"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pv-lime text-pv-ink">
                    <i className={`fa-solid ${t.ikon} text-sm`} aria-hidden="true" />
                  </span>
                  <span className="text-[14px] font-medium leading-snug text-white/90">{t.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="pv-container py-14 sm:py-20">
          <div className="grid items-center gap-8 rounded-[45px] bg-pv-mist p-8 sm:p-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:p-14">
            <div>
              <PvTextReveal as="h2" className="text-[28px] font-medium leading-tight tracking-tight sm:text-[34px]">
                Mulai tanpa risiko.
              </PvTextReveal>
              <PvTextReveal
                as="p"
                className="mt-4 max-w-[480px] text-[16px] leading-relaxed text-pv-ink/80 sm:text-[18px]"
              >
                Coba seluruh fitur selama 14 hari. Tanpa kartu kredit, tanpa komitmen — berhenti kapan
                saja.
              </PvTextReveal>
              <Link
                href="/register"
                className="mt-7 inline-flex items-center justify-center gap-3 rounded-[14px] bg-pv-ink px-7 py-4 text-[16px] font-medium text-white transition-transform duration-200 hover:-translate-y-0.5"
              >
                Mulai gratis
                <i className="fa-solid fa-arrow-right text-sm text-pv-lime" aria-hidden="true" />
              </Link>
            </div>
            <div className="mx-auto w-full max-w-[420px]">
              <PvCtaArt />
            </div>
          </div>
        </section>
      </main>

      <PvFooter />
    </div>
  );
}
