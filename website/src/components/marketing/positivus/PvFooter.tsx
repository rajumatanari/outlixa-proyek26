import Link from "next/link";
import { envPublik } from "@/config/env";
import PvLogo from "./PvLogo";
import PvNewsletter from "./PvNewsletter";

const TAUTAN = [
  { label: "Fitur", href: "/fitur" },
  { label: "Solusi", href: "/solusi" },
  { label: "Alur", href: "/alur" },
  { label: "Harga", href: "/pricing" },
  { label: "Kontak", href: "/kontak" },
];

const SOSIAL = [
  { label: "Email", ikon: "fa-envelope", href: `null` },
  { label: "Situs", ikon: "fa-globe", href: envPublik.NEXT_PUBLIC_SITE_URL },
  { label: "Daftar", ikon: "fa-arrow-right", href: "/register" },
];

export default function PvFooter() {
  const situs = envPublik.NEXT_PUBLIC_SITE_URL.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const domain =
    situs.includes("localhost") || situs.startsWith("127.")
      ? envPublik.NEXT_PUBLIC_CONTACT_EMAIL.split("@")[1] ?? "stronex.id"
      : situs;

  return (
    <footer className="pv-container pb-6 pt-16 sm:pt-20">
      <div className="rounded-[45px] bg-pv-ink px-6 py-10 text-white sm:px-10 lg:px-14">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <PvLogo light />

          <nav className="flex flex-wrap items-center gap-x-7 gap-y-3" aria-label="Navigasi footer">
            {TAUTAN.map((t) => (
              <Link
                key={t.href}
                href={t.href}
                className="text-[16px] text-white underline decoration-white/40 underline-offset-4 transition-colors hover:text-pv-lime hover:decoration-pv-lime"
              >
                {t.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            {SOSIAL.map((s) => (
              <a
                key={s.label}
                href={s.href}
                aria-label={s.label}
                target={s.href.startsWith("http") ? "_blank" : undefined}
                rel={s.href.startsWith("http") ? "noreferrer" : undefined}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-pv-ink transition-colors hover:bg-pv-lime"
              >
                <i className={`fa-solid ${s.ikon}`} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>

        <div className="my-8 h-px w-full bg-white/25" />

        <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:items-start">
          <div>
            <h3 className="text-[20px] font-medium text-pv-lime">Hubungi kami</h3>
            <address className="mt-4 space-y-2 text-[16px] not-italic leading-relaxed text-white/85">
              <p>Email : mrpije02@gmail.com</p>
              <p>Situs : {domain}</p>
              <p>Alamat : Jl. Dirgantara No. 4 (Arengka / Soekarno Hatta), Kel. Sidomulyo Timur, Kec. Marpoyan Damai, Kota Pekanbaru, Riau</p>
            </address>
          </div>

          <PvNewsletter />
        </div>
        <div className="mt-9 flex flex-col gap-2 border-t border-white/25 pt-6 text-sm text-white/65 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {new Date().getFullYear()} {envPublik.NEXT_PUBLIC_APP_NAME}. Seluruh hak cipta dilindungi.
          </p>
          <p>
            <Link href="/tentang" className="underline decoration-white/40 underline-offset-4 hover:text-pv-lime">
              Tentang STRONEX
            </Link>
            <span className="mx-3 text-white/30">|</span>
            Dibuat oleh ROOT SQUAD
          </p>
        </div>
      </div>
    </footer>
  );
}
