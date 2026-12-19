import Link from "next/link";
import type { ReactNode } from "react";
import PvNav from "@/components/marketing/positivus/PvNav";
import PvFooter from "@/components/marketing/positivus/PvFooter";
import PvTextReveal from "@/components/marketing/positivus/PvTextReveal";
import PvMotionCard from "@/components/marketing/positivus/PvMotionCard";
import {
  PvAvatar,
  PvCtaArt,
  PvSolutionArt,
} from "@/components/marketing/positivus/PvIllustrations";

export const metadata = {
  title: "Solusi — Satu Sistem untuk Setiap Bagian Bisnis",
  description:
    "Solusi STRONEX untuk point of sale, produk & inventori, pembelian & supplier, serta laporan keuangan. Dirancang untuk pemilik, admin, dan kasir.",
};

type JenisPanel = "pos" | "stok" | "pembelian" | "laporan";

interface ModulSolusi {
  slug: string;
  ikon: string;
  judul: string;
  desc: string;
  poin: string[];
  penanda: string;
  panel: JenisPanel;
}

const MODUL: ModulSolusi[] = [
  {
    slug: "point-of-sale",
    ikon: "fa-cash-register",
    judul: "Point of Sale",
    desc: "Alur kasir yang ringkas untuk transaksi harian yang cepat. Kasir bisa fokus melayani pelanggan tanpa tersendat di layar.",
    poin: [
      "Pencarian produk dan kategori yang instan.",
      "Diskon, pajak, dan metode pembayaran fleksibel.",
      "Struk transaksi siap cetak setelah pembayaran.",
      "Riwayat transaksi tersimpan otomatis.",
    ],
    penanda: "Kasir cepat, antrean lebih lancar",
    panel: "pos",
  },
  {
    slug: "produk-inventori",
    ikon: "fa-boxes-stacked",
    judul: "Produk & Inventori",
    desc: "Satu sumber data untuk semua produk dan pergerakan stok. Tidak ada lagi catatan terpisah antara gudang dan kasir.",
    poin: [
      "Master barang lengkap dengan kategori dan satuan.",
      "Harga jual dan status stok menipis terpantau.",
      "Pergerakan stok mengikuti penjualan dan pembelian.",
      "Pencarian cepat untuk ribuan SKU.",
    ],
    penanda: "Stok selalu selaras dengan transaksi",
    panel: "stok",
  },
  {
    slug: "pembelian-supplier",
    ikon: "fa-truck-field",
    judul: "Pembelian & Supplier",
    desc: "Kelola pasokan dan catat setiap pembelian dengan jelas. Data supplier dan riwayat pembelian tersimpan dalam satu tempat.",
    poin: [
      "Data supplier yang rapi dan mudah dicari.",
      "Pembelian dan penyetokkan stok dalam satu alur.",
      "Dampak ke stok dan laporan tercatat otomatis.",
      "Riwayat pembelian per supplier.",
    ],
    penanda: "Pasokan barang lebih terkendali",
    panel: "pembelian",
  },
  {
    slug: "laporan-keuangan",
    ikon: "fa-chart-pie",
    judul: "Laporan & Keuangan",
    desc: "Baca kondisi bisnis dari ringkasan yang mudah dipahami. Semua angka berasal dari transaksi yang sama, sehingga konsisten.",
    poin: [
      "Laporan penjualan dan pembelian per periode.",
      "Laba rugi dan HPP dari data transaksi.",
      "Biaya operasional terkelompok per kategori.",
      "Laporan siap dicetak untuk kebutuhan arsip.",
    ],
    penanda: "Keputusan bisnis berbasis data",
    panel: "laporan",
  },
];

const PERAN = [
  {
    ikon: "fa-crown",
    judul: "Pemilik",
    desc: "Memantau seluruh bisnis dan mengambil keputusan dari laporan yang ringkas.",
    wewenang: ["Laporan seluruh outlet", "Pengaturan bisnis", "Manajemen pengguna"],
    avatar: 1,
  },
  {
    ikon: "fa-user-gear",
    judul: "Admin",
    desc: "Mengelola produk, stok, pembelian, dan transaksi agar operasional berjalan rapi.",
    wewenang: ["Produk & inventori", "Pembelian & supplier", "Transaksi harian"],
    avatar: 2,
  },
  {
    ikon: "fa-cash-register",
    judul: "Kasir",
    desc: "Fokus melayani penjualan dan mencetak struk tanpa akses yang tidak diperlukan.",
    wewenang: ["Transaksi penjualan", "Cetak struk", "Cek stok produk"],
    avatar: 3,
  },
] as const;

const BARIS_POS = [
  { nama: "Kopi Susu", detail: "2 × Rp 18.000", total: "Rp 36.000" },
  { nama: "Croissant", detail: "1 × Rp 22.000", total: "Rp 22.000" },
  { nama: "Teh Melati", detail: "1 × Rp 20.000", total: "Rp 20.000" },
];

const BARIS_STOK = [
  { nama: "Biji Kopi Arabika", sisa: "24", status: "Aman", menipis: false },
  { nama: "Susu UHT 1L", sisa: "6", status: "Menipis", menipis: true },
  { nama: "Gelas 12oz", sisa: "180", status: "Aman", menipis: false },
];

const BARIS_BELI = [
  { supplier: "CV Sumber Kopi", no: "PO-0241", total: "Rp 2.450.000", status: "Diterima", proses: false },
  { supplier: "PT Susu Segar", no: "PO-0242", total: "Rp 860.000", status: "Diproses", proses: true },
];

function MockPanel({ jenis }: { jenis: JenisPanel }) {
  if (jenis === "pos") {
    return (
      <div className="rounded-[28px] border border-pv-ink bg-white p-5 shadow-pv">
        <div className="flex items-center justify-between border-b border-pv-ink/15 pb-3">
          <span className="text-[13px] font-medium text-pv-ink">Kasir — Outlet Utama</span>
          <span className="rounded-full bg-pv-lime px-2.5 py-1 text-[10px] font-semibold text-pv-ink">
            Terbuka
          </span>
        </div>
        <div className="mt-3 space-y-2">
          {BARIS_POS.map((b) => (
            <div
              key={b.nama}
              className="flex items-center justify-between rounded-xl border border-pv-ink/15 px-3 py-2"
            >
              <div>
                <p className="text-[13px] font-medium text-pv-ink">{b.nama}</p>
                <p className="text-[11px] text-pv-ink/55">{b.detail}</p>
              </div>
              <span className="text-[13px] font-medium tabular-nums text-pv-ink">{b.total}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between rounded-xl bg-pv-mist px-3 py-2.5">
          <span className="text-[11px] font-medium uppercase tracking-wide text-pv-ink/55">Total</span>
          <span className="text-[15px] font-medium tabular-nums text-pv-ink">Rp 78.000</span>
        </div>
        <div className="mt-2 rounded-xl bg-pv-ink py-2.5 text-center text-[13px] font-medium text-white">
          Bayar sekarang
        </div>
      </div>
    );
  }

  if (jenis === "stok") {
    return (
      <div className="rounded-[28px] border border-pv-ink bg-white p-5 shadow-pv">
        <div className="flex items-center justify-between border-b border-pv-ink/15 pb-3">
          <span className="text-[13px] font-medium text-pv-ink">Produk & Stok</span>
          <span className="rounded-full bg-pv-mist px-2.5 py-1 text-[10px] font-semibold text-pv-ink">
            3 SKU
          </span>
        </div>
        <div className="mt-3 space-y-2">
          {BARIS_STOK.map((b) => (
            <div
              key={b.nama}
              className="flex items-center justify-between gap-2 rounded-xl border border-pv-ink/15 px-3 py-2"
            >
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium text-pv-ink">{b.nama}</p>
                <p className="text-[11px] text-pv-ink/55">Sisa {b.sisa} unit</p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                  b.menipis ? "bg-pv-ink text-white" : "bg-pv-lime text-pv-ink"
                }`}
              >
                {b.status}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-pv-mist px-3 py-2.5 text-[11px] text-pv-ink/70">
          <i className="fa-solid fa-arrows-rotate text-pv-ink" aria-hidden="true" />
          Stok bergerak otomatis dari transaksi.
        </div>
      </div>
    );
  }

  if (jenis === "pembelian") {
    return (
      <div className="rounded-[28px] border border-pv-ink bg-white p-5 shadow-pv">
        <div className="flex items-center justify-between border-b border-pv-ink/15 pb-3">
          <span className="text-[13px] font-medium text-pv-ink">Pembelian Terakhir</span>
          <span className="rounded-full bg-pv-mist px-2.5 py-1 text-[10px] font-semibold text-pv-ink">
            Bulan ini
          </span>
        </div>
        <div className="mt-3 space-y-2">
          {BARIS_BELI.map((b) => (
            <div key={b.no} className="rounded-xl border border-pv-ink/15 px-3 py-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[13px] font-medium text-pv-ink">{b.supplier}</p>
                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                    b.proses ? "bg-pv-ink text-white" : "bg-pv-lime text-pv-ink"
                  }`}
                >
                  {b.status}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[11px] text-pv-ink/55">
                <span>{b.no}</span>
                <span className="font-medium tabular-nums text-pv-ink/80">{b.total}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-pv-mist px-3 py-2.5 text-[11px] text-pv-ink/70">
          <i className="fa-solid fa-boxes-packing text-pv-ink" aria-hidden="true" />
          Penyetokkan langsung menambah stok.
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-[28px] border border-pv-ink bg-white p-5 shadow-pv">
      <div className="flex items-center justify-between border-b border-pv-ink/15 pb-3">
        <span className="text-[13px] font-medium text-pv-ink">Ringkasan Bulan Ini</span>
        <span className="rounded-full bg-pv-lime px-2.5 py-1 text-[10px] font-semibold text-pv-ink">
          +12,4%
        </span>
      </div>
      <div className="mt-4 flex items-end gap-1.5">
        {[38, 52, 46, 64, 58, 72, 66, 84, 78, 90].map((h, i) => (
          <div
            key={i}
            className="flex-1 rounded-t bg-pv-ink"
            style={{ height: `${h}px`, opacity: 0.35 + (i / 9) * 0.65 }}
          />
        ))}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <div className="rounded-xl bg-pv-mist px-3 py-2">
          <p className="text-[10px] font-medium uppercase tracking-wide text-pv-ink/55">Penjualan</p>
          <p className="mt-0.5 text-[14px] font-medium tabular-nums text-pv-ink">Rp 4,32 jt</p>
        </div>
        <div className="rounded-xl bg-pv-lime px-3 py-2">
          <p className="text-[10px] font-medium uppercase tracking-wide text-pv-ink/60">Laba</p>
          <p className="mt-0.5 text-[14px] font-medium tabular-nums text-pv-ink">Rp 1,18 jt</p>
        </div>
      </div>
    </div>
  );
}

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

export default function SolusiPage() {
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
              Satu sistem untuk <span className="pv-highlight">setiap bagian bisnis.</span>
            </PvTextReveal>
            <PvTextReveal
              as="p"
              immediate
              delay={0.35}
              stagger={0.015}
              className="mt-7 max-w-[520px] text-[16px] leading-relaxed text-pv-ink/80 sm:text-[18px]"
            >
              Dari kasir sampai laporan keuangan, modul STRONEX saling terhubung sehingga setiap tim
              bekerja dengan data yang sama — tanpa saling menunggu rekap.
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
                Jelajahi fitur
              </Link>
            </div>
            <ul className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px] text-pv-ink/65">
              {["Pemilik", "Admin", "Kasir"].map((t) => (
                <li key={t} className="inline-flex items-center gap-2">
                  <span className="h-2 w-2 rotate-45 bg-pv-lime" aria-hidden="true" />
                  Peran {t}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mx-auto w-full max-w-[560px]">
            <PvSolutionArt />
          </div>
        </section>

        <section className="pv-container py-14 sm:py-20">
          <JudulBagian
            chip="Modul"
            deskripsi="Pilih modul yang dibutuhkan sekarang, lalu kembangkan tanpa mengganti sistem saat bisnis bertumbuh."
          >
            Empat modul, satu alur kerja
          </JudulBagian>

          <div className="mt-10 space-y-6 lg:mt-14 lg:space-y-8">
            {MODUL.map((m, index) => (
              <PvMotionCard key={m.slug} delay={index * 70} className="h-full">
                <article
                  id={m.slug}
                  className="grid scroll-mt-24 overflow-hidden rounded-[45px] border border-pv-ink bg-white shadow-pv lg:grid-cols-2"
                >
                  <div className={`p-7 sm:p-10 ${index % 2 === 1 ? "lg:order-2" : ""}`}>
                    <div className="flex items-center justify-between gap-4">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-pv-lime text-pv-ink">
                        <i className={`fa-solid ${m.ikon}`} aria-hidden="true" />
                      </span>
                      <span className="text-[30px] font-medium text-pv-ink/20">0{index + 1}</span>
                    </div>
                    <h3 className="mt-5 text-[22px] font-medium leading-tight sm:text-[26px]">{m.judul}</h3>
                    <p className="mt-3 text-[15px] leading-relaxed text-pv-ink/75 sm:text-[16px]">{m.desc}</p>
                    <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                      {m.poin.map((p) => (
                        <li key={p} className="flex items-start gap-2.5 text-[14px] leading-relaxed text-pv-ink/70">
                          <i className="fa-solid fa-check mt-0.5 text-[12px] text-pv-lime-dark" aria-hidden="true" />
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-pv-ink px-4 py-2 text-[13px] font-medium text-pv-ink">
                      <i className="fa-solid fa-bolt text-pv-lime-dark" aria-hidden="true" />
                      {m.penanda}
                    </p>
                  </div>

                  <div
                    className={`relative flex items-center border-t border-pv-ink bg-pv-mist p-7 sm:p-10 lg:border-t-0 ${
                      index % 2 === 1 ? "lg:order-1 lg:border-r" : "lg:border-l"
                    }`}
                  >
                    <div className="mx-auto w-full max-w-md">
                      <MockPanel jenis={m.panel} />
                    </div>
                  </div>
                </article>
              </PvMotionCard>
            ))}
          </div>
        </section>

        <section className="pv-container py-14 sm:py-20">
          <JudulBagian
            chip="Peran"
            deskripsi="Hak akses diatur per menu, sehingga setiap orang fokus pada tugasnya tanpa mengorbankan keamanan data."
          >
            Tim bekerja sesuai perannya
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
                      <h3 className="text-[20px] font-medium leading-tight">{p.judul}</h3>
                      <p className="mt-1 text-[15px] text-pv-ink/60">
                        <i className={`fa-solid ${p.ikon} mr-1.5 text-pv-lime-dark`} aria-hidden="true" />
                        Akses per peran
                      </p>
                    </div>
                  </div>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pv-lime text-pv-ink transition-transform duration-300 group-hover:rotate-12">
                    <i className="fa-solid fa-check text-sm" aria-hidden="true" />
                  </span>
                </div>
                <div className="my-5 h-px w-full bg-pv-ink/20" />
                <p className="text-[15px] leading-relaxed text-pv-ink/75 sm:text-[16px]">{p.desc}</p>
                <ul className="mt-4 space-y-2">
                  {p.wewenang.map((w) => (
                    <li key={w} className="flex items-start gap-2.5 text-[14px] text-pv-ink/70">
                      <i className="fa-solid fa-check mt-0.5 text-[12px] text-pv-lime-dark" aria-hidden="true" />
                      {w}
                    </li>
                  ))}
                </ul>
              </PvMotionCard>
            ))}
          </div>
        </section>

        <section className="pv-container py-14 sm:py-20">
          <div className="grid items-center gap-8 rounded-[45px] bg-pv-mist p-8 sm:p-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:p-14">
            <div>
              <PvTextReveal as="h2" className="text-[28px] font-medium leading-tight tracking-tight sm:text-[34px]">
                Solusi yang mengikuti cara bisnis Anda bekerja.
              </PvTextReveal>
              <PvTextReveal
                as="p"
                className="mt-4 max-w-[480px] text-[16px] leading-relaxed text-pv-ink/80 sm:text-[18px]"
              >
                Mulai dari satu outlet, lalu tumbuh tanpa mengganti sistem. Coba seluruh modul gratis
                selama 14 hari.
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
