import Link from "next/link";
import PvNav from "@/components/marketing/positivus/PvNav";
import PvFooter from "@/components/marketing/positivus/PvFooter";
import PvTextReveal from "@/components/marketing/positivus/PvTextReveal";
import PvAccordion from "@/components/marketing/positivus/PvAccordion";
import { PvCtaArt } from "@/components/marketing/positivus/PvIllustrations";

export const metadata = {
  title: "Alur Kerja",
  description:
    "Enam langkah memakai STRONEX: dari daftar dan menyiapkan toko sampai transaksi, laporan, dan pengaturan akses.",
};

export default function AlurPage() {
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
            Dari daftar sampai laporan, <span className="pv-highlight">tanpa ribet.</span>
          </PvTextReveal>
          <PvTextReveal
            as="p"
            immediate
            delay={0.35}
            stagger={0.015}
            className="mt-6 max-w-[560px] text-[16px] leading-relaxed text-pv-ink/80 sm:text-[18px]"
          >
            Enam langkah sederhana. Anda bisa berhenti di langkah mana pun dan kembali kapan saja.
          </PvTextReveal>
        </section>

        <section className="pv-container py-8 sm:py-12">
          <PvAccordion />
        </section>

        <section className="pv-container py-14 sm:py-20">
          <div className="grid items-center gap-8 rounded-[45px] bg-pv-mist p-8 sm:p-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:p-14">
            <div>
              <PvTextReveal as="h2" className="text-[28px] font-medium leading-tight tracking-tight sm:text-[34px]">
                Siap mencoba alurnya?
              </PvTextReveal>
              <PvTextReveal
                as="p"
                className="mt-4 max-w-[480px] text-[16px] leading-relaxed text-pv-ink/80 sm:text-[18px]"
              >
                Buat akun, ikuti langkah pertama, dan lihat stok serta laporan bekerja otomatis sejak
                transaksi pertama.
              </PvTextReveal>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center gap-3 rounded-[14px] bg-pv-ink px-7 py-4 text-[16px] font-medium text-white transition-transform duration-200 hover:-translate-y-0.5"
                >
                  Mulai gratis
                  <i className="fa-solid fa-arrow-right text-sm text-pv-lime" aria-hidden="true" />
                </Link>
                <Link
                  href="/fitur"
                  className="inline-flex items-center gap-2 text-[16px] font-medium text-pv-ink underline-offset-4 hover:underline"
                >
                  Lihat fitur
                </Link>
              </div>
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
