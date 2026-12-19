import Link from "next/link";
import type { ReactNode } from "react";
import PvNav from "@/components/marketing/positivus/PvNav";
import PvFooter from "@/components/marketing/positivus/PvFooter";
import PvTextReveal from "@/components/marketing/positivus/PvTextReveal";
import PvMotionCard from "@/components/marketing/positivus/PvMotionCard";
import { PvCtaArt, PvFeatureArt, PvServiceArt } from "@/components/marketing/positivus/PvIllustrations";

export const metadata = {
  title: "Fitur — Semua yang Dibutuhkan Operasional Harian",
  description:
    "Jelajahi fitur STRONEX: multi-outlet, kasir cepat, produk & stok, pembelian, laporan keuangan, dan hak akses per peran dalam satu platform POS.",
};

const MODUL = [
  {
    slug: "multi-outlet",
    ikon: "fa-store",
    judul: "Multi-Outlet",
    desc: "Kelola banyak toko dari satu akun. Setiap outlet memiliki data yang terpisah, sehingga laporan dan stok tetap akurat tanpa saling bercampur.",
    poin: [
      "Data setiap outlet terisolasi otomatis dan tetap rapi.",
      "Berpindah outlet tanpa logout atau membuka akun lain.",
      "Ringkasan performa seluruh cabang dalam satu dasbor.",
    ],
    penanda: "Untuk bisnis yang sedang bertumbuh",
  },
  {
    slug: "kasir-cepat",
    ikon: "fa-cart-shopping",
    judul: "Kasir Cepat",
    desc: "Alur transaksi yang ringkas untuk antrean panjang. Cari produk, atur diskon, terima pembayaran, lalu cetak struk dalam satu alur.",
    poin: [
      "Pencarian produk instan dengan kategori dan satuan.",
      "Diskon, pajak, dan metode pembayaran yang fleksibel.",
      "Struk transaksi tercetak rapi untuk pelanggan.",
    ],
    penanda: "Transaksi harian tanpa langkah berulang",
  },
  {
    slug: "produk-stok",
    ikon: "fa-boxes-stacked",
    judul: "Produk & Stok",
    desc: "Satu sumber data untuk semua barang. Stok bergerak mengikuti transaksi sehingga catatan fisik dan sistem selalu selaras.",
    poin: [
      "Master barang lengkap dengan kategori dan satuan.",
      "Harga jual dan status stok menipis terpantau.",
      "Pergerakan stok otomatis dari penjualan dan pembelian.",
    ],
    penanda: "Stok akurat tanpa rekap manual",
  },
  {
    slug: "pembelian",
    ikon: "fa-truck-ramp-box",
    judul: "Pembelian",
    desc: "Catat pembelian dan penyetokkan stok dari supplier dengan jelas. Setiap pembelian langsung memperbarui jumlah stok yang tersedia.",
    poin: [
      "Data supplier tersimpan rapi dan mudah dicari.",
      "Pembelian dan penyetokkan dalam satu alur.",
      "Dampak ke stok dan laporan tercatat otomatis.",
    ],
    penanda: "Pasokan barang lebih terkendali",
  },
  {
    slug: "laporan-keuangan",
    ikon: "fa-chart-line",
    judul: "Laporan Keuangan",
    desc: "Baca kondisi bisnis dari ringkasan yang mudah dipahami. Penjualan, pembelian, laba rugi, dan biaya operasional ada dalam satu tempat.",
    poin: [
      "Laporan penjualan dan pembelian per periode.",
      "Laba rugi dan HPP dihitung dari data transaksi.",
      "Biaya operasional terkelompok per kategori.",
    ],
    penanda: "Keputusan bisnis berbasis data",
  },
  {
    slug: "hak-akses",
    ikon: "fa-user-shield",
    judul: "Hak Akses per Peran",
    desc: "Atur izin akses berdasarkan peran. Kasir, admin, dan pemilik hanya melihat menu serta data yang memang dibutuhkan.",
    poin: [
      "Peran pengguna dengan izin per menu.",
      "Pemisahan tugas antara kasir, admin, dan pemilik.",
      "Data sensitif tetap terkendali di tangan yang tepat.",
    ],
    penanda: "Keamanan tanpa mempersulit tim",
  },
] as const;

const ALUR = [
  {
    no: "01",
    ikon: "fa-receipt",
    judul: "Catat transaksi",
    desc: "Kasir memproses penjualan lewat alur cepat. Produk, diskon, dan pembayaran tercatat dalam satu langkah.",
  },
  {
    no: "02",
    ikon: "fa-boxes-packing",
    judul: "Stok menyesuaikan",
    desc: "Setiap transaksi langsung menggerakkan stok. Tidak ada lagi rekap manual yang rawan selisih.",
  },
  {
    no: "03",
    ikon: "fa-chart-simple",
    judul: "Laporan siap dibaca",
    desc: "Ringkasan penjualan, pembelian, dan laba rugi tersedia otomatis untuk pemilik dan admin.",
  },
] as const;

const FONDASI = [
  {
    ikon: "fa-arrows-rotate",
    judul: "Data tersinkron",
    desc: "Semua modul membaca data yang sama, sehingga tidak ada entri ganda.",
  },
  {
    ikon: "fa-clock-rotate-left",
    judul: "Riwayat & audit",
    desc: "Perubahan transaksi dan stok tercatat agar mudah ditelusuri kembali.",
  },
  {
    ikon: "fa-lock",
    judul: "Akses terkendali",
    desc: "Izin per peran menjaga data bisnis tetap aman dan teratur.",
  },
] as const;

const VARIAN = {
  mist: {
    kartu: "bg-pv-mist text-pv-ink",
    judul: "text-pv-ink",
    isi: "text-pv-ink/75",
    label: "text-pv-ink",
    ikon: "border-pv-ink text-pv-ink",
  },
  lime: {
    kartu: "bg-pv-lime text-pv-ink",
    judul: "text-pv-ink",
    isi: "text-pv-ink/75",
    label: "text-pv-ink",
    ikon: "border-pv-ink text-pv-ink",
  },
  ink: {
    kartu: "bg-pv-ink text-white",
    judul: "text-white",
    isi: "text-white/75",
    label: "text-pv-lime",
    ikon: "border-pv-lime text-pv-lime",
  },
} as const;

const URUTAN_VARIAN = ["mist", "lime", "ink"] as const;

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

export default function FiturPage() {
  return (
    <div className="pv-home min-h-screen overflow-x-clip">
      <noscript>
        <style>{`[data-pv-reveal]{opacity:1!important;transform:none!important}`}</style>
      </noscript>
      <PvNav />

      <main>
        <section className="pv-container grid items-center gap-8 pb-10 pt-10 lg:grid-cols-[1.04fr_0.96fr] lg:gap-6 lg:pb-14 lg:pt-16">
          <div>
            <PvTextReveal
              as="h1"
              immediate
              stagger={0.075}
              className="text-[38px] font-medium leading-[1.08] tracking-tight sm:text-[50px] lg:text-[58px]"
            >
              Semua kebutuhan operasional, <span className="pv-highlight">dalam satu sistem.</span>
            </PvTextReveal>
            <PvTextReveal
              as="p"
              immediate
              delay={0.35}
              stagger={0.015}
              className="mt-7 max-w-[520px] text-[16px] leading-relaxed text-pv-ink/80 sm:text-[18px]"
            >
              Dari kasir sampai laporan keuangan, setiap modul STRONEX saling terhubung — tanpa entri
              data berulang dan tanpa alat tambahan.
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
                href="/solusi"
                className="inline-flex items-center gap-2 text-[16px] font-medium text-pv-ink underline-offset-4 hover:underline"
              >
                Lihat solusi
              </Link>
            </div>
            <ul className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px] text-pv-ink/65">
              {["Multi-outlet", "Hak akses per peran", "Berbasis cloud"].map((t) => (
                <li key={t} className="inline-flex items-center gap-2">
                  <span className="h-2 w-2 rotate-45 bg-pv-lime" aria-hidden="true" />
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mx-auto w-full max-w-[560px]">
            <PvFeatureArt />
          </div>
        </section>

        <section className="pv-container py-14 sm:py-20">
          <JudulBagian
            chip="Modul"
            deskripsi="Setiap fitur bekerja di atas data yang sama. Aktifkan sesuai kebutuhan bisnis Anda dan biarkan alurnya berjalan."
          >
            Enam fitur yang saling terhubung
          </JudulBagian>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:mt-14 lg:gap-8">
            {MODUL.map((m, index) => {
              const v = VARIAN[URUTAN_VARIAN[index % 3]];
              return (
                <PvMotionCard
                  key={m.slug}
                  delay={index * 70}
                  className={`group relative flex min-h-[340px] flex-col rounded-[45px] border border-pv-ink p-7 shadow-pv transition-colors sm:p-9 lg:p-10 ${v.kartu}`}
                >
                  <div id={m.slug} className="flex items-start justify-between gap-3 scroll-mt-24">
                    <h3 className={`max-w-[58%] text-[22px] font-medium leading-tight sm:text-[26px] ${v.judul}`}>
                      {m.judul}
                    </h3>
                    <div className="origin-top-right scale-[0.8] sm:scale-[0.82] lg:scale-100">
                      <PvServiceArt icon={m.ikon} variant={URUTAN_VARIAN[index % 3]} />
                    </div>
                  </div>

                  <p className={`mt-3 max-w-[92%] text-[15px] leading-relaxed ${v.isi} sm:text-[16px]`}>
                    {m.desc}
                  </p>

                  <ul className="mt-4 space-y-2.5">
                    {m.poin.map((p) => (
                      <li key={p} className={`flex items-start gap-2.5 text-[14px] leading-relaxed ${v.isi}`}>
                        <i className="fa-solid fa-check mt-0.5 text-[12px] text-pv-lime-dark" aria-hidden="true" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>

                  <p className={`mt-auto inline-flex items-center gap-2 pt-6 text-[14px] font-medium ${v.label}`}>
                    <span className={`flex h-8 w-8 items-center justify-center rounded-full border ${v.ikon}`}>
                      <i className="fa-solid fa-bolt text-xs" aria-hidden="true" />
                    </span>
                    {m.penanda}
                  </p>
                </PvMotionCard>
              );
            })}
          </div>
        </section>

        <section className="pv-container py-14 sm:py-20">
          <JudulBagian chip="Alur Kerja" deskripsi="Satu alur yang saling terhubung, tanpa entri data berulang di setiap langkah.">
            Transaksi → stok → laporan
          </JudulBagian>

          <div className="mt-10 grid gap-6 md:grid-cols-3 lg:mt-14 lg:gap-8">
            {ALUR.map((a, index) => (
              <PvMotionCard
                key={a.no}
                delay={index * 90}
                className="group flex h-full flex-col rounded-[45px] border border-pv-ink bg-white p-7 shadow-pv sm:p-9"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-pv-lime text-pv-ink">
                    <i className={`fa-solid ${a.ikon}`} aria-hidden="true" />
                  </span>
                  <span className="text-[30px] font-medium text-pv-ink/20">{a.no}</span>
                </div>
                <h3 className="mt-5 text-[20px] font-medium leading-tight sm:text-[22px]">{a.judul}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-pv-ink/75 sm:text-[16px]">{a.desc}</p>
              </PvMotionCard>
            ))}
          </div>
        </section>

        <section className="pv-container py-14 sm:py-20">
          <div className="rounded-[45px] bg-pv-ink p-7 text-white sm:p-10 lg:p-14">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <PvTextReveal
                as="h2"
                className="max-w-[520px] text-[26px] font-medium leading-tight tracking-tight sm:text-[32px]"
              >
                Fondasi yang sama di setiap modul
              </PvTextReveal>
              <p className="max-w-[440px] text-[15px] leading-relaxed text-white/70 sm:text-[16px]">
                Fitur boleh berbeda, tetapi data, riwayat, dan keamanan selalu konsisten di seluruh
                sistem.
              </p>
            </div>

            <div className="mt-9 grid gap-8 md:grid-cols-3 md:gap-0 md:divide-x md:divide-pv-lime/60">
              {FONDASI.map((f) => (
                <div key={f.judul} className="md:px-8 md:first:pl-0 md:last:pr-0">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-pv-lime text-pv-ink">
                    <i className={`fa-solid ${f.ikon}`} aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-[18px] font-medium text-pv-lime sm:text-[20px]">{f.judul}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-white/80 sm:text-[16px]">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="pv-container py-14 sm:py-20">
          <div className="grid items-center gap-8 rounded-[45px] bg-pv-mist p-8 sm:p-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:p-14">
            <div>
              <PvTextReveal as="h2" className="text-[28px] font-medium leading-tight tracking-tight sm:text-[34px]">
                Fitur lengkap, tanpa alat tambahan.
              </PvTextReveal>
              <PvTextReveal
                as="p"
                className="mt-4 max-w-[480px] text-[16px] leading-relaxed text-pv-ink/80 sm:text-[18px]"
              >
                Coba seluruh modul STRONEX selama 14 hari. Tanpa kartu kredit, tanpa komitmen.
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
                  href="/solusi"
                  className="inline-flex items-center gap-2 text-[16px] font-medium text-pv-ink underline-offset-4 hover:underline"
                >
                  Lihat solusi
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
