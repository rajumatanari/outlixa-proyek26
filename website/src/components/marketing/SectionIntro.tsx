import CinematicReveal from "@/components/marketing/CinematicReveal";
import ScrollWordReveal from "@/components/marketing/ScrollWordReveal";

interface SectionIntroProps {
  eyebrow: string;
  ikon: string;
  judul: string;
  deskripsi?: string;
  align?: "center" | "left";
  className?: string;
}

/** Judul bagian dengan reveal sinematik untuk halaman detail. */
export default function SectionIntro({
  eyebrow,
  ikon,
  judul,
  deskripsi,
  align = "center",
  className = "",
}: SectionIntroProps) {
  const terpusat = align === "center";

  return (
    <CinematicReveal
      variant="up"
      parallax={10}
      className={`${terpusat ? "mx-auto max-w-2xl text-center" : "max-w-2xl"} ${className}`}
    >
      <span className="stronex-eyebrow">
        <i className={ikon} aria-hidden="true" />
        {eyebrow}
      </span>
      <ScrollWordReveal
        as="h2"
        className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-ink dark:text-white sm:text-4xl"
      >
        {judul}
      </ScrollWordReveal>
      {deskripsi && (
        <p className="mt-3 text-ink-soft dark:text-slate-400">{deskripsi}</p>
      )}
    </CinematicReveal>
  );
}
