import Link from "next/link";
import CinematicReveal, { Parallax } from "@/components/marketing/CinematicReveal";
import ScrollWordReveal from "@/components/marketing/ScrollWordReveal";

interface DetailCtaProps {
  judul?: string;
  deskripsi?: string;
  labelUtama?: string;
  hrefUtama?: string;
  labelKedua?: string;
  hrefKedua?: string;
}

/** Panel CTA penutup dengan lapisan parallax untuk halaman detail. */
export default function DetailCta({
  judul = "Siap membawa bisnis Anda ke STRONEX?",
  deskripsi = "Mulai dari transaksi pertama hari ini. Gratis 14 hari, tanpa kartu kredit.",
  labelUtama = "Mulai Gratis Sekarang",
  hrefUtama = "/register",
  labelKedua = "Lihat Harga",
  hrefKedua = "/pricing",
}: DetailCtaProps) {
  return (
    <section className="stronex-container py-20 sm:py-24">
      <CinematicReveal variant="zoom">
        <div className="relative overflow-hidden rounded-[2rem] bg-ink p-8 text-center shadow-lift sm:p-14">
          <Parallax
            speed={26}
            dekoratif
            className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border border-white/10"
          />
          <Parallax
            speed={-20}
            dekoratif
            className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-white/[0.04]"
          />

          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur">
              <i className="fa-solid fa-rocket" aria-hidden="true" />
              Siap memulai?
            </span>
            <ScrollWordReveal
              as="h2"
              className="mx-auto mt-5 max-w-2xl font-heading text-3xl font-extrabold leading-tight text-white sm:text-4xl"
            >
              {judul}
            </ScrollWordReveal>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
              {deskripsi}
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href={hrefUtama}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-primary shadow-lift transition hover:-translate-y-0.5 sm:w-auto"
              >
                {labelUtama}
                <i className="fa-solid fa-arrow-right" aria-hidden="true" />
              </Link>
              <Link
                href={hrefKedua}
                className="inline-flex w-full items-center justify-center rounded-full border border-white/30 bg-white/10 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20 sm:w-auto"
              >
                {labelKedua}
              </Link>
            </div>
          </div>
        </div>
      </CinematicReveal>
    </section>
  );
}
