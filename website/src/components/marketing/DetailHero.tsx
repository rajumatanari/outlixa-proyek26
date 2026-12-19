import Link from "next/link";
import type { ReactNode } from "react";
import CinematicReveal, { Parallax } from "@/components/marketing/CinematicReveal";
import ScrollWordReveal from "@/components/marketing/ScrollWordReveal";

interface AksiHero {
  label: string;
  href: string;
}

interface DetailHeroProps {
  ikon: string;
  eyebrow: string;
  judul: ReactNode;
  deskripsi: string;
  aksiUtama?: AksiHero;
  aksiKedua?: AksiHero;
  samping?: ReactNode;
  catatan?: ReactNode;
}

/** Hero bersama untuk halaman detail publik (fitur, solusi, tentang). */
export default function DetailHero({
  ikon,
  eyebrow,
  judul,
  deskripsi,
  aksiUtama,
  aksiKedua,
  samping,
  catatan,
}: DetailHeroProps) {
  return (
    <section className="relative overflow-hidden pb-16 pt-10 sm:pb-20 sm:pt-12 lg:pt-14">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="stronex-grid absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black,transparent_78%)]" />
        <Parallax
          speed={34}
          dekoratif
          className="absolute -top-24 right-[6%] h-72 w-72 rounded-full bg-primary/[0.07] blur-3xl dark:bg-primary/10"
        />
        <Parallax
          speed={-24}
          dekoratif
          className="absolute bottom-0 left-[4%] h-60 w-60 rounded-full bg-accent/[0.07] blur-3xl dark:bg-accent/10"
        />
      </div>

      <div className="stronex-container grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
        <div className="text-center lg:text-left">
          <CinematicReveal parallax={10}>
            <span className="stronex-eyebrow">
              <i className={ikon} aria-hidden="true" />
              {eyebrow}
            </span>
          </CinematicReveal>

          <CinematicReveal delay={90} parallax={16}>
            <ScrollWordReveal
              as="h1"
              className="mt-5 font-heading text-4xl font-extrabold leading-[1.06] tracking-tight text-ink dark:text-white sm:text-5xl lg:text-[3.4rem]"
            >
              {judul}
            </ScrollWordReveal>
          </CinematicReveal>

          <CinematicReveal delay={180} parallax={22}>
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-ink-soft dark:text-slate-300 sm:text-lg lg:mx-0">
              {deskripsi}
            </p>
          </CinematicReveal>

          {(aksiUtama || aksiKedua) && (
            <CinematicReveal delay={270} parallax={28}>
              <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
                {aksiUtama && (
                  <Link
                    href={aksiUtama.href}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 sm:w-auto"
                  >
                    {aksiUtama.label}
                    <i className="fa-solid fa-arrow-right" aria-hidden="true" />
                  </Link>
                )}
                {aksiKedua && (
                  <Link
                    href={aksiKedua.href}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-line bg-surface px-7 py-3.5 text-sm font-semibold text-ink shadow-soft transition hover:-translate-y-0.5 hover:border-primary/40 hover:text-primary dark:border-line-dark dark:bg-surface-dark dark:text-slate-100 sm:w-auto"
                  >
                    {aksiKedua.label}
                  </Link>
                )}
              </div>
            </CinematicReveal>
          )}

          {catatan && (
            <CinematicReveal delay={360}>
              <div className="mt-8">{catatan}</div>
            </CinematicReveal>
          )}
        </div>

        {samping && (
          <CinematicReveal delay={220} variant="zoom" parallax={34} className="relative">
            {samping}
          </CinematicReveal>
        )}
      </div>
    </section>
  );
}
