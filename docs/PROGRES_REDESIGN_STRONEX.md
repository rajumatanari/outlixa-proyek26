# Progres Redesign STRONEX — Per Phase

> Acuan: `STRONEX_REDESIGN_GUIDE.md`
> Tanggal pembaruan: 13 Desember 2026
> Prinsip: **redesign visual saja** — tidak mengubah backend, API contract,
> skema database, autentikasi, hak akses, perhitungan, maupun alur bisnis.

## Ringkasan Stack yang Diaudit

- Frontend: Next.js 16 (App Router), React 19, Tailwind CSS 3, TypeScript.
- Data: seluruh data lewat backend Go (`backend_go/`) via `src/lib/backend.ts`
  dan proxy `/api/*`. Frontend tidak mengakses database langsung untuk runtime.
- Komponen bersama utama: `GlassCard`, `GlassButton`, `GlassModal`,
  `DataTable` (TanStack Table), `Inputs`, `Skeleton`/`EmptyState`,
  `ThemeToggle` (next-themes), `WidgetStat`, `GrafikBatang` (Recharts).
- Tidak ada dependensi animasi/3D yang terpasang sebelumnya (tidak ada
  GSAP, Motion, Lenis, Three.js).

## Inventaris Rute (hasil audit)

Publik & auth:

- `/` (landing), `/pricing`, `/login`, `/register`, `/masuk-pengelola`, `404`.

POS (`/pos/*`): dashboard, penjualan, barang, pembelian, penyetokkan, satuan,
kategori, supplier, menu, hak-akses, pengguna, identitas, setting-harga,
pengeluaran, billing, profile, laporan/{penjualan,pembelian,laba-rugi}.

Platform pengelola (`/platform/*`): dashboard, toko, toko/[id], paket,
invoice, rekening, log.

## Status Per Phase

| Phase | Isi | Status |
| --- | --- | --- |
| 1 — Audit | Struktur, rute, komponen bersama, alur auth/billing/transaksi, pencarian brand | **Selesai** |
| 2 — Brand & fondasi desain | Token warna/typografi/shadow, logo + favicon, metadata & env app name, komponen UI bersama | **Selesai** |
| 3 — Website publik | Navbar pil mengambang, hero + visual toko 3D ringan, fitur/alur/solusi/harga/FAQ/CTA/footer, halaman pricing | **Selesai** |
| 4 — Shell aplikasi terautentikasi | Sidebar & layout POS, sidebar & layout platform, topbar, banner langganan | **Selesai** |
| 5 — Seluruh halaman produk | Dashboard, auth, laporan/cetak, dan migrasi kelas visual pada komponen manager mengikuti sistem desain baru | **Selesai** |
| 6 — QA & polish | Typecheck, production build, smoke test runtime, audit sisa brand, cek responsif & dark mode | **Selesai** (build + smoke test; lihat catatan) |

## Detail Deliverable

### Phase 1 — Audit (Selesai)

- [x] Memetakan framework, styling (Tailwind), library tabel/chart/form.
- [x] Menginventaris seluruh rute `src/app/**`.
- [x] Mengidentifikasi komponen bersama agar redesign dilakukan sekali dan
      merambat konsisten, bukan tambalan CSS per halaman.
- [x] Mencatat yang **tidak boleh diubah**: kontrak API, tabel/kolom
      `stronex_*` di drizzle & backend Go (identifier internal), alur
      sesi/izin/billing, QR payload lama selain pengubah label brand.

### Phase 2 — Brand & Fondasi Desain (Selesai)

- [x] Palet STRONEX di `website/tailwind.config.ts`: primary `#625BEB`,
      primary-dark `#4842C8`, accent teal `#13A58B`, ink `#172033`,
      latar aplikasi `#F6F7FB`, surface putih, border `#E7EAF1`, serta
      token success/warning/danger dan bayangan `soft/card/lift/glow`.
- [x] Token & utilitas di `website/src/app/globals.css` (`stronex-mesh`,
      `stronex-grid`, `stronex-surface`, `stronex-eyebrow`, `reveal`),
      scrollbar, focus-visible, dukungan `prefers-reduced-motion`,
      mempertahankan CSS MetisMenu, cetak struk, dan animasi masuk lama.
- [x] Logo bersama `components/brand/StronexLogo.tsx` (`BrandMark` +
      wordmark) dan favicon baru `src/app/icon.svg`.
- [x] Metadata aplikasi (`layout.tsx`: judul, deskripsi, Open Graph,
      Twitter, `viewport.themeColor`, kredit ROOT SQUAD) dan tema
      `manifest.ts` diperbarui.
- [x] Nama aplikasi pada konfigurasi publik diganti ke **STRONEX**:
      default `src/config/env.ts`, `website/.env.example`,
      `website/.env.development` (termasuk komentar template).
- [x] Komponen UI bersama direstyle (solid surface, border halus, shadow
      lembut, state hover/focus/disabled): `GlassCard`, `GlassButton`,
      `GlassModal`, `Inputs`, `DataTable`, `Skeleton`/`EmptyState`,
      `ThemeToggle`, `WidgetStat`, `GrafikBatang`, dan warna tombol
      SweetAlert (`swal.ts`). Nama ekspor lama dipertahankan agar seluruh
      modul tetap kompatibel.

### Phase 3 — Website Publik (Selesai)

- [x] `FloatingNavbar`: navbar pil mengambang (brand kiri, tautan tengah,
      Masuk + Mulai Gratis kanan), menu seluler, keadaan mengecil saat scroll.
- [x] Hero baru: headline “Satu Platform untuk Mengelola Seluruh Bisnis.”,
      CTA Mulai Gratis / Lihat Fitur, indikator nilai faktual
      (multi-outlet, hak akses per peran, berbasis cloud).
- [x] Visual hero `ShopScene3D`: toko isometrik SVG ringan dengan kanopi,
      rak produk, pintu, panel UI mengambang (penjualan, stok menipis,
      grafik mini), parallax pointer (desktop) dan fallback statis.
      `prefers-reduced-motion` dihormati. Tidak memakai WebGL/Three.js
      agar ringan dan tidak memblokir interaksi.
- [x] Seksi pratinjau dashboard, fitur, alur kerja
      (transaksi → stok → laporan), solusi per modul, peran pengguna,
      harga dari data paket backend (`/api/paket`), FAQ berbasis perilaku
      nyata, CTA akhir, dan `MarketingFooter` dengan kredit ROOT SQUAD.
- [x] `pricing/page.tsx` dirancang ulang mengikuti navbar/footer yang sama,
      tetap memakai data paket asli dari backend serta keadaan kosong.

> Catatan keputusan teknis Phase 3: GSAP/Motion/Lenis **tidak ditambahkan**
> sebagai dependensi baru. Gerakan diwujudkan lewat CSS/IntersectionObserver
> (`Reveal`) dan parallax pointer ringan, sesuai arahan panduan untuk
> memakai solusi ringan yang sesuai stack dan tidak memperlambat aplikasi.
> Tidak ada library animasi yang saling tumpang tindih.

### Phase 4 — Shell Aplikasi Terautentikasi (Selesai)

- [x] Sidebar POS (`components/pos/Sidebar.tsx`): brand STRONEX, grup menu
      dari database tetap, status aktif gradien, grup akordeon, kartu
      pengguna dengan inisial, tombol Keluar; perilaku drawer mobile dan
      aksesibilitas (Esc, overlay, auto-tutup) dipertahankan.
- [x] Sidebar platform (`components/platform/Sidebar.tsx`): struktur grup
      MetisMenu dipertahankan, brand + label Superadmin, kartu pengguna.
- [x] Layout POS (`(pos)/pos/layout.tsx`): topbar ringkas (konteks toko,
      peran, pengguna, tema), banner status langganan direstyle dengan
      ikon dan CTA tetap ke Billing. Logika sesi/menu tidak diubah.
- [x] Layout platform (`(platform)/platform/layout.tsx`): topbar ringkas
      dengan chip pengelola dan toggle tema.

### Phase 5 — Seluruh Halaman Produk (Selesai)

- [x] Kerangka auth bersama `components/auth/AuthShell.tsx` (panel brand +
      kartu formulir) dipakai oleh login, register, dan masuk-pengelola.
      Validasi form, endpoint, dan redirect tidak diubah.
- [x] Dashboard POS: banner sapaan berbasis waktu (Asia/Jakarta), widget
      statistik baru, grafik dengan warna STRONEX. Perhitungan data tidak
      diubah.
- [x] Halaman 404 dan error direstyle dengan brand baru.
- [x] Dokumen cetak & laporan: fallback nama toko “STRONEX”, label QR
      `LPJ-STRONEX` / `SHIFT-STRONEX`, kredit “STRONEX · ROOT SQUAD”.
      Isi dan perhitungan laporan tidak diubah.
- [x] Migrasi kelas visual dari glassmorphism lama ke surface solid pada
      komponen operasional (HakAksesMatrix, KasirGrid, KeranjangPOS,
      PembelianManager, PenyetokkanManager, PaketManager, BillingTokoClient,
      form modal, ImageUpload, FlatpickrCalendar, manajer platform, dll.)
      serta pemetaan teks `slate-*` ke token `ink-*` agar aksen konsisten.
      File internal yang tidak terkait presentasi (drizzle, lib, proxy)
      tidak diubah; pemformatan yang terlanjur tersentuh telah dikembalikan.
      Perbaikan lanjutan: token `dark:border-line` yang terlalu terang
      dinormalisasi menjadi `dark:border-line-dark` pada 7 titik
      (ImageUpload, FlatpickrCalendar, TokoPenggunaManager,
      PembelianManager, PenggunaManager, PenyetokkanManager).

### Phase 6 — QA & Polish (Selesai — build + smoke test)

- [x] TypeScript check (`node node_modules/typescript/bin/tsc --noEmit`):
      **lulus** (tanpa output error).
- [x] Production build (`npm run build`, Next.js 16.5.1 Turbopack):
      **lulus** — seluruh rute ter-generate (9 halaman statis, sisanya
      dinamis sesuai sesi).
- [x] Smoke test runtime (server produksi lokal, port 3210):
  - `/` → 200, memuat STRONEX, judul “STRONEX — Satu Platform untuk
    Seluruh Bisnis”, 0 kemunculan “Stronex” (case-insensitive).
  - `/login`, `/register`, `/masuk-pengelola`, `/pricing` → 200,
    memuat STRONEX, tanpa “Stronex”.
  - `/manifest.webmanifest` → 200, nama **STRONEX**, tema `#625BEB`.
  - `/icon.svg` → 200, mark STRONEX baru.
  - `/pos/dashboard` & `/platform/dashboard` tanpa sesi → 307
    (redirect guard berfungsi seperti semula).
- [x] Audit akhir brand: pencarian `stronex` (case-insensitive) pada
      `website/src` di luar `drizzle/` → **tidak ada sisa**.
      Pada `.env.example` & `.env.development` → bersih
      (`NEXT_PUBLIC_APP_NAME="STRONEX"`). Yang sengaja dibiarkan internal:
      tabel/kolom `stronex_*`, modul Go `stronex/backend/...`, dan nama
      paket npm `stronex` (bukan permukaan pengguna; mengubahnya berisiko
      dan tidak diperlukan oleh panduan).
- [x] Cek responsif & dark mode (analisis statis + CSS ter-build):
  - Seluruh tabel `min-w-[...]` (DataTable, HakAksesMatrix, Billing,
    Pembelian, Penyetokkan, LaporanTransaksi) berada di dalam wrapper
    `overflow-x-auto`; halaman publik memakai `overflow-x-clip`.
  - Token STRONEX terverifikasi ada pada CSS hasil build; tidak ditemukan
    `dark:bg-surface`/`dark:text-ink` tanpa sufiks yang akan gelap-menyatu.
  - Drawer navigasi mobile, kartu mengambang hero (sembunyi sebagian pada
    layar kecil), dan `prefers-reduced-motion` telah ditangani.

> Catatan keterbatasan verifikasi: backend Go tidak dijalankan pada
> lingkungan ini, sehingga halaman terautentikasi tidak dapat dibuka
> dengan data sesi nyata. Halaman-halaman tersebut terkompilasi, memakai
> komponen & shell bersama yang sudah terverifikasi, dan guard redirect
> berfungsi. Disarankan pemeriksaan visual manual terakhir dengan akun
> demo (backend berjalan) untuk tiap peran sebelum rilis.

## Lanjutan — Tema & Font Flat: Geist + Biru Solid (Selesai)

Atas permintaan pemilik produk, tema diperbarui total menjadi gaya SaaS
modern yang datar (tanpa gradasi warna) dengan font Geist:

- **Font**: Poppins/Open Sans/Fira Code diganti **Geist** (heading + body,
  variabel `--font-sans`) dan **Geist Mono** (data, `--font-data`) via
  `next/font/google` di `layout.tsx`. Keluarga `font-heading`/`font-body`/
  `font-data` tetap dipakai komponen, jadi tidak ada perubahan pemakaian.
- **Warna**: primer biru solid `#2563EB` (hover `#1D4ED8`, soft `#EFF6FF`);
  aksen teal merek dihapus (tersisa status: sukses `#059669`,
  warning `#D97706`, danger `#DC2626`); ink slate `#0F172A/#64748B/#94A3B8`;
  latar datar `#F8FAFC` (light) / `#0B1220` (dark); surface & border slate.
  Token di `tailwind.config.ts` dan `globals.css` diselaraskan
  (termasuk `manifest.ts` dan `viewport`).
- **Tanpa gradien**: token `brand-gradient`/`mesh-gradient`/`hero-glow`
  dihapus; `.stronex-mesh` kini warna datar; teks gradien hero, panel CTA
  gradien (menjadi panel ink solid), banner dashboard (ink solid), ubin
  ikon fitur, avatar sidebar, ikon 404, aura hero/auth, dan seluruh
  `linearGradient` SVG pada `ShopScene3D` (diganti isian solid; bayangan
  menjadi elips datar) telah dibersihkan. Shadow berwarna
  `shadow-glow*` (25 titik) diganti `shadow-sm`; bayangan token
  (`soft/card/lift`) ditipiskan menjadi netral. Satu-satunya pemakaian
  fungsi `linear-gradient` yang tersisa adalah pola garis grid
  `stronex-grid` (hard-stop, bukan gradien warna) dan masker fade-nya.
- **Brand**: `BrandMark` dan `icon.svg` kini kotak biru solid `#2563EB`
  dengan monogram S putih, tanpa gradien/bayangan glow.
- **Animasi tetap**: drift kamera, sway kanopi, sparkles, parallax pointer,
  dan float kartu pada adegan toko tidak berubah perilakunya — hanya
  warnanya yang diluruskan ke palet datar.
- **Verifikasi**: `tsc --noEmit` lulus; `npm run build` lulus (font Geist
  terunduh dan ter-embed); smoke test produksi — `/`, `/login`, `/pricing`
  200 tanpa kelas gradien/glow, CSS hasil build memuat Geist/`#2563eb`
  dan tidak memuat `#625beb`/`bg-brand-gradient`/`shadow-glow`;
  pencarian `bg-gradient|bg-clip-text|brand-gradient|mesh-gradient|
  shadow-glow|linearGradient` pada `website/src` → 0 hasil.

## Kriteria Penerimaan (pemetaan panduan §14)

- Branding: nama produk STRONEX konsisten pada UI publik, judul/metadata,
  favicon, login/register, footer, dan dokumen cetak. ROOT SQUAD tampil
  sebagai kredit tim. Identifier internal database tetap (disengaja).
- Desain: navbar pil berfungsi desktop & mobile; hero memakai adegan toko
  ringan dengan fallback; shell aplikasi konsisten; loading/kosong/error
  memakai komponen bersama yang sudah direstyle.
- Animasi: transisi halus untuk hero/reveal/modal/drawer; tanpa library
  tambahan; `prefers-reduced-motion` dihormati.
- Fungsi: auth, peran & izin, transaksi/POS, produk & stok, pembelian,
  laporan, dan billing **tidak diubah logikanya** (hanya lapisan presentasi).
- Kualitas: typecheck + production build lulus; smoke test runtime lulus;
  tidak ada sisa brand lama pada permukaan pengguna.

## Perbaikan Desember 2026 (pasca redesign)

- Drawer mobile POS & platform sekarang pakai `useDrawerGeser`: geser dari tepi kiri buka, geser drawer/overlay ke kiri tutup, posisi ikut jari, ambang kecepatan saat dilepas, gerak vertikal tidak ganggu scroll, klik sisa drag diblokir.
- `DataTable` tampil sebagai list kartu di layar kecil (di bawah `lg`), tabel tetap di desktop; tabel custom di beberapa manager (pengguna toko, billing, penyetokkan, laporan, hak akses, item pembelian, transaksi dashboard) sudah menyesuaikan. Tabel cetak PDF tidak diubah.
- Verifikasi: `tsc --noEmit` dan `bun run build` lulus; uji sentuh mode mobile dan desktop tanpa error konsol maupun overflow horizontal.

## Status Akhir & Catatan

Redesign total selesai pada lapisan presentasi. Perubahan mengikuti
prinsip panduan: pahami proyek yang ada, terapkan identitas baru secara
sistematis, dan jangan mematahkan perilaku produk yang sudah bekerja.
Tiga hal yang perlu diketahui reviewer:

1. Animasi memakai CSS/IntersectionObserver, bukan GSAP/Motion/Lenis
   tambahan — disengaja agar tidak menambah dependensi dan menjaga
   kinerja (panduan: “prefer lightweight solution”).
2. Adegan toko memakai SVG isometrik + parallax pointer, bukan Three.js —
   ringan, tajam, dapat diakses (label `role="img"`), dan tetap tampil
   tanpa JavaScript.
3. Identifier internal `stronex_*` pada database/backend dan nama paket
   npm sengaja tidak diganti demi kompatibilitas; hanya branding
   yang terlihat pengguna yang berubah ke STRONEX.
4. Tema kini datar: Geist + Geist Mono, aksen biru solid `#2563EB`,
   tanpa gradien warna (selain pola grid dekoratif) — lihat bagian
   “Lanjutan — Tema & Font Flat” di atas.
