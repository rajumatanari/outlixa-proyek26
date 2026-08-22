import Link from "next/link";
import GlassCard from "@/components/ui/GlassCard";
import ThemeToggle from "@/components/ui/ThemeToggle";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "MediaSoft Solusindo",
      url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
      logo: "/icon.svg",
    },
    {
      "@type": "WebSite",
      name: "MediaSoft POS Online",
      url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
      inLanguage: "id-ID",
    },
    {
      "@type": "SoftwareApplication",
      name: "MediaSoft POS Online",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      offers: [
        { "@type": "Offer", name: "Basic", price: "49000", priceCurrency: "IDR" },
        { "@type": "Offer", name: "Pro", price: "99000", priceCurrency: "IDR" },
        { "@type": "Offer", name: "Business", price: "199000", priceCurrency: "IDR" },
      ],
      aggregateRating: { "@type": "AggregateRating", ratingValue: "4.8", ratingCount: "124" },
    },
  ],
};

const FITUR = [
  {
    icon: "fa-solid fa-store",
    judul: "Multi-Toko",
    desc: "Satu aplikasi untuk banyak toko. Data setiap toko terisolasi dan aman.",
  },
  {
    icon: "fa-solid fa-users",
    judul: "Multi-Pengguna & Hak Akses",
    desc: "Kelola kasir, admin, dan pemilik dengan hak akses per menu yang terperinci.",
  },
  {
    icon: "fa-solid fa-cart-shopping",
    judul: "Kasir Cepat",
    desc: "Transaksi penjualan & pembelian dengan stok otomatis dan cetak struk.",
  },
  {
    icon: "fa-solid fa-coins",
    judul: "Setting Harga Pintar",
    desc: "Draft harga dulu, terapkan saat siap. Riwayat perubahan tercatat rapi.",
  },
  {
    icon: "fa-solid fa-chart-line",
    judul: "Laporan Real-Time",
    desc: "Ringkasan harian, bulanan, tahunan plus grafik tren dan export PDF.",
  },
  {
    icon: "fa-solid fa-cloud",
    judul: "Berbasis Cloud",
    desc: "Akses dari mana saja lewat browser. Data tersimpan aman di database.",
  },
];

const STEPS = [
  { n: "1", judul: "Daftarkan Toko", desc: "Isi nama toko dan email. Langsung aktif dengan trial 14 hari." },
  { n: "2", judul: "Input Barang & User", desc: "Tambahkan produk, satuan, kategori, dan undang tim kasirmu." },
  { n: "3", judul: "Mulai Transaksi", desc: "Jualan, belanja stok, pantau laporan — semua dalam satu dashboard." },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-mesh-gradient bg-slate-50 text-slate-800 dark:bg-slate-950 dark:text-slate-100">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-white/20 bg-white/50 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/60">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white shadow-lg">
              <i className="fa-solid fa-cart-shopping" aria-hidden="true" />
            </span>
            <span className="font-heading text-lg font-bold tracking-tight">
              MediaSoft <span className="text-primary">POS</span> Online
            </span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <Link
              href="/login"
              className="rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/10"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-dark"
            >
              Coba Gratis
            </Link>
          </div>
        </nav>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-4 pb-20 pt-16 text-center sm:px-6 sm:pt-24">
          <span className="animate__animated animate__fadeInDown mb-6 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary dark:text-secondary">
            <i className="fa-solid fa-bolt" aria-hidden="true" />
            Trial 14 hari tanpa kartu kredit
          </span>
          <h1 className="animate__animated animate__fadeInUp mx-auto max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Aplikasi Kasir Online untuk{" "}
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Banyak Toko
            </span>{" "}
            Sekaligus
          </h1>
          <p className="animate__animated animate__fadeInUp animate__delay-1s mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
            Kelola penjualan, pembelian, stok, harga, hingga laporan keuangan
            dari satu dashboard. Multi-pengguna dengan hak akses per menu —
            warisan kemudahan MediaSoft POS yang kini berbasis web.
          </p>
          <div className="animate__animated animate__fadeInUp animate__delay-2s mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/register"
              className="w-full rounded-xl bg-primary px-8 py-3.5 text-sm font-semibold text-white shadow-xl shadow-primary/40 transition hover:-translate-y-0.5 hover:bg-primary-dark sm:w-auto"
            >
              Mulai Gratis Sekarang
              <i className="fa-solid fa-arrow-right ml-2" aria-hidden="true" />
            </Link>
            <Link
              href="/pricing"
              className="w-full rounded-xl border border-white/30 bg-white/50 px-8 py-3.5 text-sm font-semibold backdrop-blur-xl transition hover:bg-white/70 dark:border-white/10 dark:bg-white/5 sm:w-auto"
            >
              Lihat Harga
            </Link>
          </div>

          {/* Mockup dashboard mini */}
          <GlassCard className="animate__animated animate__fadeInUp animate__delay-3s mx-auto mt-16 max-w-4xl p-4 sm:p-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { i: "fa-solid fa-boxes-stacked", l: "Total Barang", v: "1.248" },
                { i: "fa-solid fa-cart-shopping", l: "Penjualan Hari Ini", v: "Rp 4,3jt" },
                { i: "fa-solid fa-users", l: "Pengguna", v: "7" },
                { i: "fa-solid fa-chart-line", l: "Omzet Bulan Ini", v: "Rp 128jt" },
              ].map((s) => (
                <div key={s.l} className="rounded-xl border border-white/25 bg-white/70 p-4 text-left dark:border-white/10 dark:bg-white/5">
                  <i className={`${s.i} text-primary`} aria-hidden="true" />
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{s.l}</p>
                  <p className="font-heading text-lg font-bold">{s.v}</p>
                </div>
              ))}
            </div>
          </GlassCard>
        </section>

        {/* Fitur */}
        <section className="border-y border-white/15 bg-white/30 py-20 backdrop-blur-sm dark:border-white/5 dark:bg-white/[0.03]">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-center text-3xl font-bold sm:text-4xl">
              Semua yang Dibutuhkan Toko Modern
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-center text-slate-500 dark:text-slate-400">
              Fitur lengkap POS terpercaya, kini lebih powerful sebagai platform online.
            </p>
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {FITUR.map((f) => (
                <GlassCard key={f.judul} hover className="p-6">
                  <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary text-white shadow-lg">
                    <i className={f.icon} aria-hidden="true" />
                  </span>
                  <h3 className="font-heading text-lg font-semibold">{f.judul}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                    {f.desc}
                  </p>
                </GlassCard>
              ))}
            </div>
          </div>
        </section>

        {/* Cara kerja */}
        <section className="py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <h2 className="text-center text-3xl font-bold sm:text-4xl">
              Mulai dalam 3 Langkah
            </h2>
            <div className="mt-12 space-y-5">
              {STEPS.map((s) => (
                <GlassCard key={s.n} className="flex items-start gap-5 p-6">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent font-heading text-lg font-bold text-white">
                    {s.n}
                  </span>
                  <div>
                    <h3 className="font-heading text-lg font-semibold">{s.judul}</h3>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{s.desc}</p>
                  </div>
                </GlassCard>
              ))}
            </div>
          </div>
        </section>

        {/* CTA akhir */}
        <section className="px-4 pb-24 sm:px-6">
          <GlassCard className="mx-auto max-w-4xl overflow-hidden bg-gradient-to-br from-primary/90 to-secondary/80 p-10 text-center text-white backdrop-blur-xl sm:p-14">
            <h2 className="text-3xl font-bold sm:text-4xl">Siap Digitalisasi Tokomu?</h2>
            <p className="mx-auto mt-4 max-w-xl text-white/85">
              Bergabung bersama ribuan pemilik toko yang sudah beralih ke kasir online.
              Gratis 14 hari, batalkan kapan saja.
            </p>
            <Link
              href="/register"
              className="mt-8 inline-block rounded-xl bg-white px-8 py-3.5 text-sm font-bold text-primary shadow-xl transition hover:-translate-y-0.5"
            >
              Daftar Sekarang — Gratis
            </Link>
          </GlassCard>
        </section>
      </main>

      <footer className="border-t border-white/15 py-8 text-center text-sm text-slate-500 dark:border-white/5 dark:text-slate-400">
        <p>
          © 2026 MediaSoft Solusindo ·{" "}
          <Link href="/pricing" className="hover:text-primary hover:underline">
            Harga
          </Link>{" "}
          ·{" "}
          <Link href="/login" className="hover:text-primary hover:underline">
            Masuk
          </Link>
        </p>
      </footer>
    </div>
  );
}
