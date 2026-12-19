import { envPublik } from "@/config/env";
import PvNav from "@/components/marketing/positivus/PvNav";
import PvFooter from "@/components/marketing/positivus/PvFooter";
import PvTextReveal from "@/components/marketing/positivus/PvTextReveal";
import PvContactForm from "@/components/marketing/positivus/PvContactForm";
import { PvContactArt } from "@/components/marketing/positivus/PvIllustrations";

export const metadata = {
  title: "Kontak",
  description:
    "Hubungi tim STRONEX untuk demo, informasi harga, atau bantuan memindahkan data toko Anda ke sistem baru.",
};

const situs = envPublik.NEXT_PUBLIC_SITE_URL.replace(/^https?:\/\//, "").replace(/\/$/, "");
const domain = situs.includes("localhost") || situs.startsWith("127.")
  ? (envPublik.NEXT_PUBLIC_CONTACT_EMAIL.split("@")[1] ?? "stronex.id")
  : situs;

const KONTAK = [
  {
    label: "Email",
    nilai: "mrpije02@gmail.com",
    href: `null`,
    ikon: "fa-envelope",
  },
  {
    label: "Situs",
    nilai: domain,
    href: envPublik.NEXT_PUBLIC_SITE_URL,
    ikon: "fa-globe",
  },
{
  label: "Alamat",
  nilai: "Jl. Dirgantara No. 4 (Arengka / Soekarno Hatta), Kel. Sidomulyo Timur, Kec. Marpoyan Damai, Kota Pekanbaru, Riau",
  href: "https://www.google.com/maps/search/?api=1&query=Jl.+Dirgantara+No.+4,+Sidomulyo+Timur,+Marpoyan+Damai,+Pekanbaru,+Riau",
  ikon: "fa-location-dot",
},
];

export default function KontakPage() {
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
            <span className="pv-chip">Kontak</span> Hubungi kami
          </PvTextReveal>
          <PvTextReveal
            as="p"
            immediate
            delay={0.35}
            stagger={0.015}
            className="mt-6 max-w-[560px] text-[16px] leading-relaxed text-pv-ink/80 sm:text-[18px]"
          >
            Tanyakan apa saja : demo, harga, atau cara memindahkan data toko Anda ke STRONEX. Kami
            membalas lewat email pada hari kerja.
          </PvTextReveal>
        </section>

        <section className="pv-container py-8 sm:py-12">
          <div className="grid gap-6 sm:grid-cols-3">
            {KONTAK.map((k) => {
              const isi = (
                <>
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-pv-lime text-pv-ink">
                    <i className={`fa-solid ${k.ikon}`} aria-hidden="true" />
                  </span>
                  <span className="mt-4 block text-[15px] font-medium text-pv-ink/60">{k.label}</span>
                  <span className="mt-1 block break-words text-[17px] font-medium text-pv-ink">
                    {k.nilai}
                  </span>
                </>
              );

              return k.href ? (
                <a
                  key={k.label}
                  href={k.href}
                  target={k.href.startsWith("http") ? "_blank" : undefined}
                  rel={k.href.startsWith("http") ? "noreferrer" : undefined}
                  className="rounded-[45px] border border-pv-ink bg-white p-7 shadow-pv transition-transform duration-200 hover:-translate-y-1 sm:p-8"
                >
                  {isi}
                </a>
              ) : (
                <div key={k.label} className="rounded-[45px] border border-pv-ink bg-white p-7 shadow-pv sm:p-8">
                  {isi}
                </div>
              );
            })}
          </div>
        </section>

        <section className="pv-container py-14 sm:py-20">
          <div className="grid items-center gap-10 rounded-[45px] bg-pv-mist p-7 sm:p-10 lg:grid-cols-[1fr_0.9fr] lg:gap-12 lg:p-14">
            <PvContactForm />
            <div className="mx-auto w-full max-w-[380px]">
              <PvContactArt />
            </div>
          </div>
        </section>
      </main>

      <PvFooter />
    </div>
  );
}
