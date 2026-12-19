import Link from "next/link";
import type { ReactNode } from "react";
import PvNav from "@/components/marketing/positivus/PvNav";
import PvFooter from "@/components/marketing/positivus/PvFooter";
import PvTextReveal from "@/components/marketing/positivus/PvTextReveal";
import PvMotionCard from "@/components/marketing/positivus/PvMotionCard";
import { PvCtaArt, PvHeroArt, PvServiceArt } from "@/components/marketing/positivus/PvIllustrations";

export const metadata = {
  title: "Tentang — STRONEX oleh ROOT SQUAD",
  description:
    "Kenali STRONEX, platform POS dan manajemen bisnis untuk toko, kafe, dan multi-outlet. Dibangun oleh ROOT SQUAD untuk operasional yang lebih rapi.",
};

const PRINSIP = [
  {
    ikon: "fa-bullseye",
    judul: "Mulai dari masalah nyata",
    desc: "Setiap fitur lahir dari kebutuhan operasional toko, bukan dari daftar fitur pesaing.",
  },
  {
    ikon: "fa-feather",
    judul: "Sederhana untuk dipakai",
    desc: "Alur yang jelas lebih penting daripada banyak tombol. Tim baru bisa langsung bekerja.",
  },
  {
    ikon: "fa-database",
    judul: "Data yang bisa dipercaya",
    desc: "Satu sumber data untuk semua modul, sehingga laporan selalu konsisten.",
  },
];

const NILAI = [
  {
    ikon: "fa-feather",
    judul: "Sederhana",
    desc: "Antarmuka yang bersih dan alur yang mudah dipahami oleh tim di lapangan.",
    variant: "mist",
  },
  {
    ikon: "fa-magnifying-glass-chart",
    judul: "Jelas",
    desc: "Setiap angka bisa ditelusuri ke transaksinya. Tidak ada laporan yang membingungkan.",
    variant: "lime",
  },
  {
    ikon: "fa-gauge-high",
    judul: "Cepat",
    desc: "Transaksi dan pencarian dirancang untuk antrean nyata, bukan demo.",
    variant: "ink",
  },
  {
    ikon: "fa-shield-halved",
    judul: "Terpercaya",
    desc: "Hak akses per peran dan riwayat data menjaga bisnis tetap aman.",
    variant: "mist",
  },
] as const;

const PERJALANAN = [
  {
    tahap: "Riset",
    ikon: "fa-compass-drafting",
    judul: "Dimulai dari masalah nyata",
    desc: "Kami mendengarkan pemilik toko, admin, dan kasir tentang alur kerja yang paling menyita waktu.",
  },
  {
    tahap: "Bangun",
    ikon: "fa-code",
    judul: "Dibangun bersama pengguna",
    desc: "STRONEX dirancang iteratif bersama pengguna agar setiap modul benar-benar terpakai.",
  },
  {
    tahap: "Tumbuh",
    ikon: "fa-seedling",
    judul: "Terus berkembang",
    desc: "Dari satu outlet ke banyak cabang, sistem tumbuh tanpa memaksa bisnis berubah total.",
  },
] as const;

const VARIAN = {
  mist: {
    kartu: "bg-pv-mist text-pv-ink",
    judul: "text-pv-ink",
    isi: "text-pv-ink/75",
    ikon: "border-pv-ink text-pv-ink",
    label: "text-pv-ink",
  },
  lime: {
    kartu: "bg-pv-lime text-pv-ink",
    judul: "text-pv-ink",
    isi: "text-pv-ink/75",
    ikon: "border-pv-ink text-pv-ink",
    label: "text-pv-ink",
  },
  ink: {
    kartu: "bg-pv-ink text-white",
    judul: "text-white",
    isi: "text-white/75",
    ikon: "border-pv-lime text-pv-lime",
    label: "text-pv-lime",
  },
} as const;

function JudulBagian({
  chip,
  children,
  deskripsi,
}: {
  chip: string;
  children: ReactNode;
  deskripsi?: string;
}) {
  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between lg:gap-12">
      <PvTextReveal
        as="h2"
        className="max-w-[600px] text-[30px] font-medium leading-[1.16] tracking-tight sm:text-[38px] lg:text-[40px]"
      >
        <span className="pv-chip">{chip}</span> {children}
      </PvTextReveal>
      {deskripsi && (
        <PvTextReveal
          as="p"
          stagger={0.015}
          className="max-w-[520px] text-[16px] leading-relaxed text-pv-ink/80 sm:text-[18px]"
        >
          {deskripsi}
        </PvTextReveal>
      )}
    </div>
  );
}

export default function TentangPage() {
  return (
    <div className="pv-home min-h-screen overflow-x-clip">
      <noscript>
        <style>{`[data-pv-reveal]{opacity:1!important;transform:none!important}`}</style>
      </noscript>
      <PvNav />

      <main>
        {/* ============ HERO ============ */}
        <section className="pv-container grid items-center gap-8 pb-10 pt-10 lg:grid-cols-[1.04fr_0.96fr] lg:gap-6 lg:pb-14 lg:pt-16">
          <div>
            <PvTextReveal
              as="h1"
              immediate
              stagger={0.075}
              className="text-[38px] font-medium leading-[1.08] tracking-tight sm:text-[50px] lg:text-[56px]"
            >
              Teknologi yang membuat bisnis{" "}
              <span className="pv-highlight">bekerja lebih rapi.</span>
            </PvTextReveal>
            <PvTextReveal
              as="p"
              immediate
              delay={0.35}
              stagger={0.015}
              className="mt-7 max-w-[520px] text-[16px] leading-relaxed text-pv-ink/80 sm:text-[18px]"
            >
              STRONEX adalah platform POS dan manajemen bisnis untuk toko, kafe, dan multi-outlet.
              Kami percaya sistem yang baik membuat tim lebih fokus melayani pelanggan.
            </PvTextReveal>
            <div className="mt-8 flex flex-wrap items-center gap-4">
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
            <p className="mt-7 text-[14px] text-pv-ink/60">
              Dibuat oleh <span className="font-semibold text-pv-ink">ROOT SQUAD</span> — One Platform.
              Every Transaction.
            </p>
          </div>
          <div className="relative mx-auto w-full max-w-[560px]">
            <PvHeroArt />
          </div>
        </section>

        {/* ============ MISI ============ */}
        <section className="pv-container py-14 sm:py-20">
          <JudulBagian
            chip="Misi"
            deskripsi="Banyak bisnis kecil dan menengah masih mengelola transaksi, stok, dan laporan di tempat terpisah. STRONEX menyatukannya agar pemilik bisa fokus bertumbuh."
          >
            Membuat operasional bisnis terasa lebih ringan
          </JudulBagian>

          <div className="mt-10 grid items-stretch gap-6 lg:mt-14 lg:grid-cols-[0.95fr_1.05fr] lg:gap-8">
            <div className="flex flex-col justify-between rounded-[45px] bg-pv-ink p-8 text-white sm:p-10">
              <i className="fa-solid fa-quote-left text-[26px] text-pv-lime" aria-hidden="true" />
              <p className="mt-5 text-[18px] leading-relaxed text-white/85 sm:text-[20px]">
                Sistem yang baik tidak menambah pekerjaan. Ia menghilangkan pekerjaan yang tidak perlu
                dilakukan dua kali.
              </p>
              <p className="mt-6 text-[15px] font-medium text-pv-lime">— Tim STRONEX</p>
            </div>

            <div className="space-y-4">
              {PRINSIP.map((p, i) => (
                <PvMotionCard key={p.judul} delay={i * 90}>
                  <div className="flex items-start gap-4 rounded-[28px] border border-pv-ink bg-white p-5 shadow-pv sm:p-6">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-pv-lime text-pv-ink">
                      <i className={`fa-solid ${p.ikon}`} aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-[18px] font-medium text-pv-ink">{p.judul}</h3>
                      <p className="mt-1 text-[15px] leading-relaxed text-pv-ink/70">{p.desc}</p>
                    </div>
                  </div>
                </PvMotionCard>
              ))}
            </div>
          </div>
        </section>

        {/* ============ NILAI ============ */}
        <section className="pv-container py-14 sm:py-20">
          <JudulBagian
            chip="Nilai"
            deskripsi="Prinsip sederhana yang membentuk setiap keputusan produk dan pengalaman pengguna STRONEX."
          >
            Nilai yang kami pegang
          </JudulBagian>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4 lg:gap-7">
            {NILAI.map((n, i) => {
              const v = VARIAN[n.variant];
              return (
                <PvMotionCard
                  key={n.judul}
                  delay={i * 80}
                  className={`flex h-full flex-col rounded-[45px] border border-pv-ink p-7 shadow-pv ${v.kartu}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className={`text-[20px] font-medium leading-tight ${v.judul}`}>{n.judul}</h3>
                    <div className="origin-top-right scale-[0.82]">
                      <PvServiceArt icon={n.ikon} variant={n.variant} />
                    </div>
                  </div>
                  <p className={`mt-3 text-[15px] leading-relaxed ${v.isi}`}>{n.desc}</p>
                  <span className={`mt-auto inline-flex items-center gap-2 pt-6 text-[13px] font-medium ${v.label}`}>
                    <span className={`flex h-8 w-8 items-center justify-center rounded-full border ${v.ikon}`}>
                      <i className={`fa-solid ${n.ikon} text-xs`} aria-hidden="true" />
                    </span>
                    Prinsip
                  </span>
                </PvMotionCard>
              );
            })}
          </div>
        </section>

        {/* ============ PERJALANAN ============ */}
        <section className="pv-container py-14 sm:py-20">
          <JudulBagian
            chip="Perjalanan"
            deskripsi="Kami membangun STRONEX selangkah demi selangkah, selalu bersama pengguna."
          >
            Dari riset menuju sistem yang dipakai
          </JudulBagian>

          <div className="mt-10 grid gap-6 md:grid-cols-3 lg:mt-14 lg:gap-8">
            {PERJALANAN.map((p, i) => (
              <PvMotionCard key={p.tahap} delay={i * 100} className="h-full">
                <article className="flex h-full flex-col rounded-[45px] border border-pv-ink bg-white p-7 shadow-pv sm:p-8">
                  <div className="flex items-center justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-pv-lime text-pv-ink">
                      <i className={`fa-solid ${p.ikon}`} aria-hidden="true" />
                    </span>
                    <span className="text-[30px] font-medium text-pv-ink/20">0{i + 1}</span>
                  </div>
                  <p className="mt-5 text-[12px] font-semibold uppercase tracking-[0.18em] text-pv-ink/50">
                    {p.tahap}
                  </p>
                  <h3 className="mt-1 text-[20px] font-medium leading-tight">{p.judul}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-pv-ink/75">{p.desc}</p>
                </article>
              </PvMotionCard>
            ))}
          </div>
        </section>

        {/* ============ TIM ============ */}
        <section className="pv-container py-14 sm:py-20">
          <div className="grid items-center gap-8 rounded-[45px] bg-pv-mist p-8 sm:p-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:p-14">
            <div>
              <span className="pv-chip">Tim</span>
              <PvTextReveal
                as="h2"
                className="mt-4 max-w-[520px] text-[28px] font-medium leading-tight tracking-tight sm:text-[34px]"
              >
                Di balik STRONEX ada ROOT SQUAD
              </PvTextReveal>
              <PvTextReveal
                as="p"
                className="mt-4 max-w-[520px] text-[16px] leading-relaxed text-pv-ink/80 sm:text-[18px]"
              >
                Tim kecil yang percaya bahwa perangkat lunak bisnis harus terasa ringan. Kami merancang,
                membangun, dan merawat STRONEX agar tetap relevan dengan kebutuhan lapangan.
              </PvTextReveal>
              <div className="mt-6 flex flex-wrap gap-2">
                {[
                  { label: "Produk" },
                  { label: "Rekayasa" },
                  { label: "Desain" },
                  { label: "Dukungan" },
                  { label: "Kontributor", nama: "erma133", salam: "Assalamualaikum, semoga bermanfaat!" },
                ].map((t) => (
                  <span
                    key={t.label}
                    className="rounded-full border border-pv-ink/25 bg-white px-3.5 py-1.5 text-[12px] font-semibold text-pv-ink cursor-help group"
                    title={
                      t.nama
                        ? `${t.nama} — ${t.salam} (kontributor GitHub, tanpa akses login)`
                        : undefined
                    }
                  >
                    {t.label}{t.nama && " "}
                    {t.nama && (
                      <span className="text-pv-lime font-medium">({t.nama})</span>
                    )}
                  </span>
                ))}
              </div>
              <div className="mt-7 grid max-w-md grid-cols-3 gap-3">
                {[
                  { nilai: "1", label: "Platform" },
                  { nilai: "6", label: "Modul inti" },
                  { nilai: "14", label: "Hari trial" },
                ].map((s) => (
                  <div key={s.label} className="rounded-[22px] border border-pv-ink bg-white px-3 py-4 text-center">
                    <p className="font-heading text-2xl font-semibold text-pv-ink">{s.nilai}</p>
                    <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wide text-pv-ink/50">
                      {s.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
            <div className="mx-auto w-full max-w-[420px]">
              <PvCtaArt />
            </div>
          </div>
        </section>

        {/* ============ CTA ============ */}
        <section className="pv-container pb-2 pt-4 sm:pb-4 sm:pt-6">
          <div className="rounded-[45px] bg-pv-ink px-7 py-10 text-white sm:px-12 sm:py-14">
            <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div>
                <PvTextReveal
                  as="h2"
                  className="max-w-[560px] text-[28px] font-medium leading-tight tracking-tight sm:text-[34px]"
                >
                  Mari bertumbuh bersama STRONEX.
                </PvTextReveal>
                <p className="mt-3 max-w-[520px] text-[16px] leading-relaxed text-white/75 sm:text-[18px]">
                  Bergabung dengan bisnis yang sudah merapikan transaksi, stok, dan laporan dalam satu
                  platform.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center gap-3 rounded-[14px] bg-pv-lime px-7 py-4 text-[16px] font-medium text-pv-ink transition-transform duration-200 hover:-translate-y-0.5"
                >
                  Mulai gratis
                  <i className="fa-solid fa-arrow-right text-sm" aria-hidden="true" />
                </Link>
                <Link
                  href="/solusi"
                  className="inline-flex items-center gap-2 text-[16px] font-medium text-pv-lime underline-offset-4 hover:underline"
                >
                  Lihat solusi
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PvFooter />
    </div>
  );
}
