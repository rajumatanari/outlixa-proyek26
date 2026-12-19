import Link from "next/link";
import type { ReactNode } from "react";
import { envPublik } from "@/config/env";
import PvNav from "@/components/marketing/positivus/PvNav";
import PvFooter from "@/components/marketing/positivus/PvFooter";
import PvTextReveal from "@/components/marketing/positivus/PvTextReveal";
import PvMotionCard from "@/components/marketing/positivus/PvMotionCard";
import PvAccordion from "@/components/marketing/positivus/PvAccordion";
import PvContactForm from "@/components/marketing/positivus/PvContactForm";
import {
  PvAvatar,
  PvContactArt,
  PvCtaArt,
  PvServiceArt,
} from "@/components/marketing/positivus/PvIllustrations";
import PvHeroCarousel from "@/components/marketing/positivus/PvHeroCarousel";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "STRONEX",
      url: envPublik.NEXT_PUBLIC_SITE_URL,
      logo: "/icon.png",
      founder: { "@type": "Organization", name: "ROOT SQUAD" },
    },
    {
      "@type": "WebSite",
      name: "STRONEX",
      url: envPublik.NEXT_PUBLIC_SITE_URL,
      inLanguage: "id-ID",
    },
    {
      "@type": "SoftwareApplication",
      name: "STRONEX",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      description:
        "Aplikasi kasir dan manajemen stok untuk toko, kafe, dan bisnis multi-outlet. Penjualan, stok, pembelian, dan laporan dalam satu sistem.",
    },
  ],
};

const FITUR = [
  {
    judul: "Kasir cepat",
    desc: "Cari produk, atur diskon, pilih pembayaran, lalu cetak struk dalam hitungan detik.",
    ikon: "fa-cash-register",
    variant: "mist",
  },
  {
    judul: "Produk & stok",
    desc: "Kelola barang, kategori, satuan, dan harga. Stok berkurang otomatis setiap penjualan.",
    ikon: "fa-boxes-stacked",
    variant: "lime",
  },
  {
    judul: "Pembelian",
    desc: "Catat pembelian dari supplier dan stok bertambah tanpa rekap manual.",
    ikon: "fa-cart-shopping",
    variant: "ink",
  },
  {
    judul: "Laporan",
    desc: "Penjualan, pembelian, laba rugi, dan biaya operasional dalam satu halaman yang mudah dibaca.",
    ikon: "fa-chart-line",
    variant: "mist",
  },
  {
    judul: "Multi-outlet",
    desc: "Satu akun untuk banyak toko. Data tiap outlet terpisah dan laporan tidak tercampur.",
    ikon: "fa-store",
    variant: "lime",
  },
  {
    judul: "Hak akses",
    desc: "Atur menu yang boleh dibuka kasir, admin, dan pemilik sesuai perannya.",
    ikon: "fa-user-shield",
    variant: "ink",
  },
] as const;

const KASUS = [
  {
    judul: "Toko kelontong",
    teks: "Ribuan SKU dalam satu layar kasir. Pencarian produk dan peringatan stok menipis tampil otomatis.",
    href: "/solusi",
  },
  {
    judul: "Kafe & restoran",
    teks: "Pesanan cepat saat jam sibuk, struk tercetak, dan stok bahan berkurang tanpa catatan terpisah.",
    href: "/fitur",
  },
  {
    judul: "Bisnis multi-outlet",
    teks: "Satu akun untuk banyak toko. Data tiap outlet terpisah dan laporan tidak tercampur.",
    href: "/pricing",
  },
];

const PERAN = [
  {
    judul: "Pemilik",
    sub: "Akses penuh",
    desc: "Pantau omzet, laba rugi, dan kondisi stok semua outlet dalam satu dashboard.",
    avatar: 1,
  },
  {
    judul: "Admin",
    sub: "Operasional",
    desc: "Kelola produk, pembelian, stok, dan pengaturan harian tanpa keluar dari alur kerja.",
    avatar: 2,
  },
  {
    judul: "Kasir",
    sub: "Transaksi",
    desc: "Layar kasir cepat: cari produk, terapkan diskon, bayar, lalu cetak struk.",
    avatar: 3,
  },
] as const;

const NILAI = [
  {
    label: "Otomatis",
    teks: "Setiap transaksi langsung memotong stok. Tidak ada lagi hitung ulang di akhir hari.",
  },
  {
    label: "Terukur",
    teks: "Omzet, laba kotor, dan biaya operasional tersaji dalam satu laporan yang mudah dibaca.",
  },
  {
    label: "Terkendali",
    teks: "Hak akses per menu menjaga data tetap rapi: kasir fokus jualan, pemilik memegang kendali.",
  },
];

const KEMAMPUAN = [
  "Kasir",
  "Stok",
  "Laporan",
  "Multi-outlet",
  "Hak akses",
  "Pembelian",
  "Billing",
];

const VARIAN = {
  mist: {
    kartu: "bg-pv-mist text-pv-ink",
    judul: "text-pv-ink",
    isi: "text-pv-ink/75",
    tautan: "text-pv-ink",
    ikon: "border-pv-ink text-pv-ink",
  },
  lime: {
    kartu: "bg-pv-lime text-pv-ink",
    judul: "text-pv-ink",
    isi: "text-pv-ink/75",
    tautan: "text-pv-ink",
    ikon: "border-pv-ink text-pv-ink",
  },
  ink: {
    kartu: "bg-pv-ink text-white",
    judul: "text-white",
    isi: "text-white/75",
    tautan: "text-pv-lime",
    ikon: "border-pv-lime text-pv-lime",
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

export default function LandingPage() {
  return (
    <div className="pv-home min-h-screen overflow-x-clip">
      <noscript>
        <style>{`[data-pv-reveal]{opacity:1!important;transform:none!important}`}</style>
      </noscript>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PvNav />

      <main>
        {/* ============ HERO ============ */}
        <section className="pv-container grid items-center gap-8 pb-10 pt-10 lg:grid-cols-[1.04fr_0.96fr] lg:gap-6 lg:pb-14 lg:pt-16">
          <div>
            <PvTextReveal
              as="h1"
              immediate
              split="char"
              delay={0.1}
              stagger={0.018}
              distance={30}
              className="text-[38px] font-medium leading-[1.08] tracking-tight sm:text-[50px] lg:text-[58px]"
            >
              Catat penjualan sekali. Stok dan laporan{" "}
              <span className="pv-highlight">beres sendiri.</span>
            </PvTextReveal>

            <PvTextReveal
              as="p"
              immediate
              delay={0.35}
              stagger={0.015}
              className="mt-7 max-w-[520px] text-[16px] leading-relaxed text-pv-ink/80 sm:text-[18px]"
            >
              Kasir untuk toko, kafe, dan bisnis multi-outlet. Setiap penjualan langsung mengurangi
              stok, menambah omzet, dan muncul di laporan.
            </PvTextReveal>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-3 rounded-[14px] bg-pv-ink px-7 py-4 text-[16px] font-medium text-white transition-transform duration-200 hover:-translate-y-0.5"
              >
                Mulai gratis
                <i className="fa-solid fa-arrow-right text-sm text-pv-lime" aria-hidden="true" />
              </Link>
              <span className="text-[15px] text-pv-ink/65">Trial 14 hari, tanpa kartu kredit.</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[560px]">
            <PvHeroCarousel />
          </div>
        </section>

        {/* ============ KEMAMPUAN / LOGO STRIP ============ */}
        <section aria-label="Kemampuan STRONEX" className="pv-container py-6">
          <div className="pv-marquee-wrap pv-mask-x overflow-hidden border-y border-pv-ink/15 py-6">
            <div className="pv-marquee items-center">
              {[0, 1].map((grup) => (
                <div key={grup} className="flex shrink-0 items-center gap-12 pr-12 sm:gap-16 sm:pr-16">
                  {KEMAMPUAN.map((k) => (
                    <span
                      key={`${grup}-${k}`}
                      className="flex items-center gap-12 text-[20px] font-semibold tracking-tight text-pv-ink/40 sm:gap-16 sm:text-[24px]"
                    >
                      {k}
                      <span className="h-2 w-2 rotate-45 bg-pv-ink/25" aria-hidden="true" />
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ============ FITUR ============ */}
        <section id="fitur" className="pv-container scroll-mt-24 py-14 sm:py-20">
          <JudulBagian
            chip="Fitur"
            deskripsi="Dari transaksi pertama sampai laporan akhir bulan, semuanya memakai data yang sama. Tidak ada rekap ganda."
          >
            Semua yang dibutuhkan toko, dalam satu sistem
          </JudulBagian>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:mt-14 lg:gap-8">
            {FITUR.map((f, index) => {
              const v = VARIAN[f.variant];
              return (
                <PvMotionCard
                  key={f.judul}
                  delay={index * 70}
                  className={`group relative flex min-h-[300px] flex-col rounded-[45px] border border-pv-ink p-7 shadow-pv transition-colors sm:min-h-[320px] sm:p-9 lg:p-10 ${v.kartu}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <PvTextReveal
                      as="h3"
                      stagger={0.05}
                      className={`max-w-[52%] text-[22px] font-medium leading-tight sm:text-[26px] ${v.judul}`}
                    >
                      {f.judul}
                    </PvTextReveal>
                    <div className="origin-top-right scale-[0.8] sm:scale-[0.82] lg:scale-100">
                      <PvServiceArt icon={f.ikon} variant={f.variant} />
                    </div>
                  </div>

                  <p className={`mt-3 max-w-[85%] text-[15px] leading-relaxed ${v.isi} sm:text-[16px]`}>
                    {f.desc}
                  </p>

                  <Link
                    href="/fitur"
                    className={`mt-auto inline-flex items-center gap-3 pt-8 text-[16px] font-medium ${v.tautan}`}
                  >
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-full border ${v.ikon} transition-transform duration-300 group-hover:translate-x-1`}
                    >
                      <i className="fa-solid fa-arrow-right text-xs" aria-hidden="true" />
                    </span>
                    Pelajari
                  </Link>
                </PvMotionCard>
              );
            })}
          </div>
        </section>

        {/* ============ CTA ============ */}
        <section className="pv-container py-4 sm:py-6">
          <div className="grid items-center gap-8 rounded-[45px] bg-pv-mist p-8 sm:p-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:p-14">
            <div>
              <PvTextReveal
                as="h2"
                split="char"
                stagger={0.03}
                distance={24}
                className="text-[28px] font-medium leading-tight tracking-tight sm:text-[34px]"
              >
                Mari kita mulai.
              </PvTextReveal>
              <PvTextReveal
                as="p"
                className="mt-4 max-w-[480px] text-[16px] leading-relaxed text-pv-ink/80 sm:text-[18px]"
              >
                Coba STRONEX hari ini. Tambahkan produk, jalankan transaksi pertama, dan lihat
                stok serta laporan bekerja otomatis.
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

        {/* ============ STUDI KASUS ============ */}
        <section className="pv-container py-14 sm:py-20">
          <JudulBagian chip="Studi Kasus" deskripsi="Tiga cara toko memakai STRONEX setiap hari.">
            Contoh nyata dari lapangan
          </JudulBagian>

          <div className="mt-10 grid overflow-hidden rounded-[45px] bg-pv-ink text-white md:grid-cols-3 lg:mt-14">
            {KASUS.map((k, index) => (
              <div
                key={k.judul}
                className={`p-8 sm:p-10 ${
                  index < KASUS.length - 1 ? "border-b border-pv-lime/60 md:border-b-0 md:border-r" : ""
                }`}
              >
                <PvTextReveal
                  as="h3"
                  stagger={0.055}
                  className="text-[20px] font-medium leading-snug text-pv-lime sm:text-[22px]"
                >
                  {k.judul}
                </PvTextReveal>
                <p className="mt-4 text-[15px] leading-relaxed text-white/80 sm:text-[16px]">{k.teks}</p>
                <Link
                  href={k.href}
                  className="group mt-6 inline-flex items-center gap-2 text-[16px] font-medium text-pv-lime"
                >
                  Selengkapnya
                  <i
                    className="fa-solid fa-arrow-right text-xs transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* ============ ALUR KERJA ============ */}
        <section id="proses" className="pv-container scroll-mt-24 py-14 sm:py-20">
          <JudulBagian
            chip="Alur Kerja"
            deskripsi="Enam langkah sederhana. Anda bisa berhenti di langkah mana pun dan kembali kapan saja."
          >
            Dari daftar sampai laporan, tanpa ribet
          </JudulBagian>

          <div className="mt-10 lg:mt-14">
            <PvAccordion />
          </div>
        </section>

        {/* ============ PERAN ============ */}
        <section id="solusi" className="pv-container scroll-mt-24 py-14 sm:py-20">
          <JudulBagian
            chip="Untuk Siapa"
            deskripsi="Hak akses diatur per menu. Setiap orang melihat layar yang relevan dengan pekerjaannya."
          >
            Satu akun, akses sesuai peran
          </JudulBagian>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-8">
            {PERAN.map((p, index) => (
              <PvMotionCard
                key={p.judul}
                delay={index * 90}
                className="group flex h-full flex-col rounded-[45px] border border-pv-ink bg-white p-7 shadow-pv sm:p-8"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <PvAvatar variant={p.avatar} />
                    <div>
                      <PvTextReveal as="h3" stagger={0.06} className="text-[20px] font-medium leading-tight">
                        {p.judul}
                      </PvTextReveal>
                      <p className="mt-1 text-[15px] text-pv-ink/60">{p.sub}</p>
                    </div>
                  </div>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pv-lime text-pv-ink transition-transform duration-300 group-hover:rotate-12">
                    <i className="fa-solid fa-check text-sm" aria-hidden="true" />
                  </span>
                </div>
                <div className="my-5 h-px w-full bg-pv-ink/20" />
                <p className="text-[15px] leading-relaxed text-pv-ink/75 sm:text-[16px]">{p.desc}</p>
                <Link
                  href="/solusi"
                  className="group/link mt-auto inline-flex items-center gap-2 pt-6 text-[15px] font-medium text-pv-ink"
                >
                  Lihat solusi peran
                  <i
                    className="fa-solid fa-arrow-right text-xs transition-transform duration-300 group-hover/link:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </PvMotionCard>
            ))}
          </div>
        </section>

        {/* ============ NILAI ============ */}
        <section className="pv-container py-14 sm:py-20">
          <JudulBagian chip="Kenapa" deskripsi="Tiga hal yang membuat pekerjaan harian terasa lebih ringan.">
            Alasan toko memilih STRONEX
          </JudulBagian>

          <div className="mt-10 rounded-[45px] bg-pv-ink p-7 text-white sm:p-10 lg:mt-14 lg:p-14">
            <div className="grid gap-8 md:grid-cols-3 md:gap-0 md:divide-x md:divide-pv-lime/60">
              {NILAI.map((n) => (
                <div key={n.label} className="md:px-8 md:first:pl-0 md:last:pr-0">
                  <i className="fa-solid fa-quote-left text-[26px] text-pv-lime" aria-hidden="true" />
                  <PvTextReveal
                    as="p"
                    stagger={0.012}
                    className="mt-4 text-[16px] leading-relaxed text-white/85 sm:text-[18px]"
                  >
                    {n.teks}
                  </PvTextReveal>
                  <p className="mt-5 text-[16px] font-medium text-pv-lime">— {n.label}</p>
                </div>
              ))}
            </div>

            <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-t border-white/20 pt-6">
              <p className="text-[15px] text-white/70">Dibuat untuk pemilik yang ingin angka rapi.</p>
              <Link
                href="/fitur"
                className="group inline-flex items-center gap-3 text-[16px] font-medium text-pv-lime"
              >
                Jelajahi fitur
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-pv-lime transition-transform duration-300 group-hover:translate-x-1">
                  <i className="fa-solid fa-arrow-right text-xs" aria-hidden="true" />
                </span>
              </Link>
            </div>
          </div>
        </section>

        {/* ============ KONTAK ============ */}
        <section id="kontak" className="pv-container scroll-mt-24 py-14 sm:py-20">
          <JudulBagian
            chip="Kontak"
            deskripsi="Tanyakan apa saja: demo, harga, atau cara memindahkan data toko Anda."
          >
            Hubungi kami
          </JudulBagian>

          <div className="mt-10 grid items-center gap-10 rounded-[45px] bg-pv-mist p-7 sm:p-10 lg:mt-14 lg:grid-cols-[1fr_0.9fr] lg:gap-12 lg:p-14">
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
