# STRONEX --- UI/UX Redesign & Motion Design Brief

## Proposal redesign untuk kompetisi website \| Team Root Squad

> **Tujuan utama:** mengubah tampilan Stronex POS secara menyeluruh
> menjadi produk SaaS Point of Sale yang modern, cerah, premium, ramah
> pengguna, dan memiliki identitas visual yang kuat. Redesign harus
> terasa seperti produk baru, bukan sekadar mengganti warna atau
> mempercantik beberapa komponen.
> hapus semua embel embel stronex termasuk isi folder ini menjadi stronex 
------------------------------------------------------------------------

## 1. Ringkasan proyek

**Nama produk:** Stronex\
**Jenis produk:** Web-based Point of Sale (POS) dan manajemen banyak
toko/outlet\
**Tim:** Root Squad\
**Arah desain:** Bright modern SaaS, playful-professional, clean, soft
3D, dan motion yang halus.

Stronex membantu pemilik usaha mengelola penjualan, pembelian, produk,
stok, harga, pengguna, biaya operasional, serta laporan keuangan dari
satu dashboard. Sistem mendukung banyak outlet dan hak akses pengguna
berdasarkan peran/menu.

### Masalah pada tampilan saat ini

Berdasarkan screenshot yang diberikan:

-   Landing page sudah memiliki pesan produk dan CTA, tetapi tampilannya
    masih terasa seperti template SaaS generik.
-   Area dashboard menggunakan sidebar yang cukup berat secara visual
    dan konten terasa padat.
-   Kartu statistik, panel laporan, dan elemen navigasi belum memiliki
    hierarki visual yang cukup kuat.
-   Belum ada identitas visual yang khas untuk membedakan Stronex dari
    aplikasi kasir lainnya.
-   Pengalaman antarmuka perlu dibuat lebih konsisten antara landing
    page, dashboard, dan halaman operasional.
-   Pesan status seperti langganan kedaluwarsa perlu ditampilkan dengan
    jelas, tetapi tidak mendominasi seluruh halaman.

**Catatan penting:** redesign ini berfokus pada UI/UX dan presentasi
visual. Jangan menghapus atau mengubah alur bisnis, API, database,
autentikasi, perhitungan transaksi, maupun permission yang sudah
berjalan tanpa audit dan persetujuan terlebih dahulu.

------------------------------------------------------------------------


## 1A. Prinsip utama: redesign menyeluruh untuk seluruh aplikasi

**Dua screenshot yang diberikan hanya referensi arah visual (mood, warna, kebersihan layout, dan kualitas presentasi). Screenshot tersebut BUKAN permintaan untuk memprioritaskan atau hanya mendesain ulang landing page dan halaman Laporan Laba Rugi.**

Seluruh halaman Stronex harus mengikuti satu tema visual dan satu design system yang sama. Jangan sampai landing page terlihat modern, tetapi halaman transaksi, produk, stok, pembelian, pengaturan, profil, dan halaman lainnya masih memakai desain lama.

### Aturan konsistensi global

- Terapkan design tokens yang sama untuk warna, font, radius, border, shadow, spacing, ikon, dan ukuran kontrol di semua halaman.
- Terapkan pola navigasi, header, breadcrumb, page title, tombol, filter, tabel, form, modal, alert, toast, empty state, dan loading state secara konsisten.
- Setiap halaman boleh memiliki komposisi dan komponen khusus sesuai kebutuhan tugasnya, tetapi harus tetap terasa sebagai bagian dari produk Stronex yang sama.
- Jangan menyalin layout dashboard atau laporan ke semua halaman. Keseragaman berarti bahasa visualnya sama, bukan semua halaman memiliki susunan konten yang identik.
- Prioritaskan usability sesuai konteks: halaman kasir harus cepat untuk transaksi; halaman stok harus nyaman untuk pencarian dan pengelolaan inventaris; halaman laporan harus jelas untuk membaca data; halaman pengaturan harus mudah dipahami.
- Semua state dan variasi komponen harus konsisten: default, hover, focus, active, selected, disabled, loading, success, warning, dan error.
- Pastikan tampilan desktop, tablet, dan mobile dirancang sebagai pengalaman yang utuh, bukan sekadar mengecilkan layout desktop.

### Cakupan halaman yang wajib diaudit dan diselaraskan

Audit source code dan routing untuk menemukan seluruh halaman aktual. Daftar berikut adalah cakupan minimum berdasarkan domain POS; sesuaikan dengan fitur yang benar-benar ada di proyek.

| Area | Halaman/fitur yang perlu diselaraskan |
|---|---|
| Marketing & akses | Landing page, fitur, harga, FAQ, login, register, lupa/reset password |
| Ringkasan | Dashboard utama, ringkasan outlet, aktivitas terbaru |
| Penjualan | POS/kasir, daftar transaksi, detail transaksi, pembayaran, struk/print |
| Produk | Daftar produk, tambah/edit produk, kategori, variasi/varian, barcode jika tersedia |
| Inventaris | Stok, mutasi stok, stok masuk/keluar, stok menipis, penyesuaian dan riwayat |
| Pembelian | Daftar pembelian, buat pembelian, detail pembelian, pemasok jika tersedia |
| Pelanggan | Daftar pelanggan, detail pelanggan, tambah/edit pelanggan jika tersedia |
| Multi-outlet | Daftar outlet, detail outlet, pemilih outlet, ringkasan antar-outlet jika tersedia |
| Laporan & keuangan | Laporan penjualan, pembelian, laba rugi, biaya operasional, arus kas, ekspor/cetak jika tersedia |
| Pengguna & akses | Daftar pengguna, undangan/tambah pengguna, role, permission, profil |
| Pengaturan | Pengaturan toko, pajak, metode pembayaran, preferensi, integrasi, dan konfigurasi yang memang tersedia |
| Langganan | Billing, paket, status langganan, riwayat pembayaran jika tersedia |
| Sistem | Notifikasi, halaman bantuan, empty state, 404, 403, 500, halaman maintenance, dan error state |

Jangan mengarang halaman atau fitur baru hanya karena tercantum di daftar. Verifikasi dahulu keberadaan fitur dari routing, menu, API, dan source code.

### Definisi hasil akhir

Saat pengguna berpindah dari halaman POS ke Produk, dari Produk ke Stok, dari Laporan ke Pengaturan, atau ke halaman lain, identitas visual Stronex harus tetap konsisten. Yang berubah adalah struktur dan komponen sesuai kebutuhan aktivitas, bukan tema desainnya.

## 2. Konsep visual baru

### Creative direction: "Bright Commerce, Effortless Control"

Bayangkan Stronex sebagai pusat kendali bisnis yang terasa ringan,
optimistis, dan mudah dipahami. Gunakan ruang kosong yang cukup,
permukaan putih bersih, warna aksen yang segar, ilustrasi toko 3D yang
sederhana, dan animasi mikro yang responsif.

Karakter visual:

-   **Cerah:** dominasi warna terang, bukan dashboard gelap.
-   **Modern:** layout rapi, tipografi tegas, radius konsisten, dan ikon
    sederhana.
-   **Ramah:** ilustrasi 3D toko kecil dengan bentuk membulat dan warna
    lembut.
-   **Profesional:** angka, tabel, laporan, dan status tetap mudah
    dibaca.
-   **Berkarakter:** gunakan elemen visual khas Stronex seperti bentuk
    lengkung, orbit, kartu mengambang, atau motif alur transaksi.

Hindari efek glassmorphism berlebihan, gradien di setiap komponen,
bayangan terlalu tebal, warna neon, dan animasi yang mengganggu
pekerjaan kasir.

### Palet warna yang disarankan

  Token            Warna       Penggunaan
  ---------------- ----------- ----------------------------------
  Primary          `#625BEB`   CTA, tombol utama, link aktif
  Primary Dark     `#4942C8`   Hover dan penekanan
  Mint             `#36C9A5`   Keberhasilan, pertumbuhan, aksen
  Sky              `#67B9F7`   Informasi, grafik, ilustrasi
  Peach            `#FFB78D`   Aksen ilustrasi dan highlight
  Background       `#F7F8FC`   Latar aplikasi
  Surface          `#FFFFFF`   Kartu, modal, navbar
  Text Primary     `#172033`   Judul dan teks utama
  Text Secondary   `#68738A`   Deskripsi dan label
  Border           `#E8EBF3`   Garis pemisah
  Danger           `#E96875`   Error dan status kritis
  Warning          `#E9A23B`   Peringatan

Gunakan gradien secara selektif, misalnya
`linear-gradient(120deg, #625BEB 0%, #36C9A5 100%)` untuk highlight hero
atau elemen dekoratif. Pastikan teks di atas gradien tetap memiliki
kontras yang baik.

### Tipografi

Gunakan satu keluarga sans-serif modern, misalnya **Plus Jakarta Sans**
atau **Inter**.

-   Heading hero: 56--72 px desktop, tebal, line-height rapat.
-   Heading halaman: 28--36 px.
-   Heading kartu: 16--20 px.
-   Body: 14--16 px.
-   Label/tabel: 12--14 px.
-   Angka penting: 24--32 px, gunakan tabular numerals agar angka
    stabil.

Jangan memakai terlalu banyak ukuran atau ketebalan font. Buat skala
tipografi konsisten melalui design tokens.

### Bentuk dan permukaan

-   Radius kartu: 20--24 px.
-   Radius tombol: 12--16 px.
-   Radius pill: 999 px.
-   Border tipis `#E8EBF3`.
-   Shadow lembut dan realistis, misalnya
    `0 12px 32px rgba(30, 42, 80, 0.07)`.
-   Jarak antarkomponen menggunakan skala 4/8 px.
-   Gunakan ikon satu gaya (outline atau duotone), jangan mencampur
    banyak gaya.

------------------------------------------------------------------------

## 3. Landing page baru

Landing page menjadi wajah utama Stronex dan harus langsung menjelaskan
manfaat produk serta membuat pengunjung tertarik mencoba.

### 3.1 Floating pill navbar

Buat navbar mengambang berbentuk pill, bukan bar penuh yang menempel di
tepi layar.

**Desktop:**

-   Posisi fixed atau sticky di bagian atas, dengan jarak 20--28 px dari
    tepi atas.
-   Lebar mengikuti konten, maksimal sekitar 1120--1200 px.
-   Background putih dengan opacity tinggi, border tipis, dan shadow
    lembut.
-   Logo Stronex di kiri.
-   Navigasi di tengah: Fitur, Solusi, Harga, Tentang.
-   Di kanan: Masuk dan tombol "Coba Gratis".
-   Saat halaman discroll, navbar mengecil sedikit atau menjadi lebih
    solid dengan transisi halus.
-   Item aktif diberi pill kecil atau indikator yang jelas.

**Mobile:**

-   Navbar pill tetap ringkas.
-   Logo di kiri dan tombol menu di kanan.
-   Menu dibuka sebagai panel/dropdown yang mudah dijangkau.
-   Hindari menu yang terlalu lebar atau menutupi CTA penting.

### 3.2 Hero section dengan toko 3D ringan

Buat hero dua kolom pada desktop:

**Kolom kiri** - Eyebrow badge: "Smart POS untuk bisnis yang terus
berkembang". - Headline utama:\
**"Semua Toko Terkelola. Bisnis Makin Terkendali."** - Deskripsi:\
"Kelola penjualan, stok, pembelian, tim, dan laporan dari satu platform
POS yang praktis untuk setiap outlet." - CTA utama: "Mulai Gratis"
dengan ikon panah. - CTA sekunder: "Jelajahi Fitur". - Microcopy: "Mulai
tanpa kartu kredit" hanya jika memang sesuai dengan kebijakan trial
produk.

**Kolom kanan** - Ilustrasi 3D sebuah toko mini modern: fasad toko,
kanopi, pintu kaca, rak produk, mesin kasir/POS, paket barang, dan
tanaman kecil. - Tambahkan kartu UI kecil yang mengambang di sekitar
toko: "Penjualan hari ini", "Stok terpantau", atau "Outlet aktif". -
Gunakan palet primary, mint, sky, dan peach. - Ilustrasi boleh memakai
model 3D ringan, CSS 3D, atau aset ilustrasi teroptimasi. Jangan memuat
model 3D besar hanya untuk dekorasi. - Berikan gerakan idle yang sangat
halus: floating, parallax ringan, dan sedikit rotasi saat pointer
bergerak pada desktop.

**Mobile:** susun headline dan CTA terlebih dahulu, kemudian ilustrasi
3D. Kurangi detail objek dan matikan parallax pointer.

### 3.3 Section setelah hero

1.  **Trust strip** --- teks singkat seperti "Satu dashboard untuk
    seluruh operasional toko".
2.  **Problem/solution** --- jelaskan masalah pencatatan terpisah dan
    bagaimana Stronex menyatukannya.
3.  **Fitur unggulan** --- kartu visual untuk Penjualan, Produk & Stok,
    Multi-Outlet, Pengguna & Hak Akses, Pembelian, dan Laporan.
4.  **Product showcase** --- preview dashboard dengan mockup
    browser/device, bukan screenshot mentah yang tidak konsisten.
5.  **Alur penggunaan** --- Setup toko → Tambahkan produk → Mulai
    transaksi → Pantau laporan.
6.  **Keunggulan multi-outlet** --- jelaskan pemantauan banyak cabang
    dari satu akun.
7.  **Testimoni/logo pelanggan** --- tampilkan hanya jika data
    pelanggan/testimoni benar-benar tersedia.
8.  **Pricing** --- paket, batasan, dan fitur harus sesuai dengan harga
    produk yang sebenarnya.
9.  **FAQ** --- pertanyaan tentang trial, outlet, pengguna, data, dan
    pembayaran.
10. **Final CTA** --- ajakan membuat akun atau mencoba demo.
11. **Footer** --- navigasi, bantuan, sosial media, dan informasi legal.

Jangan membuat angka statistik, testimoni, logo klien, atau klaim
keamanan yang belum terverifikasi.

------------------------------------------------------------------------

## 4. Redesign dashboard aplikasi

Dashboard harus mengutamakan kecepatan kerja, keterbacaan data, dan
konsistensi. Tampilan boleh lebih ekspresif daripada dashboard lama,
tetapi tetap efisien untuk penggunaan harian.

### 4.1 Struktur layout

**Desktop:**

-   Sidebar kiri selebar sekitar 240--260 px.
-   Area konten fleksibel dengan padding 28--36 px.
-   Header halaman memuat breadcrumb/konteks, judul, deskripsi, dan aksi
    yang relevan.
-   Gunakan latar `#F7F8FC`, kartu putih, border tipis, dan shadow
    ringan.
-   Sidebar bisa dibuat compact/collapsible.
-   Konten memiliki lebar maksimal yang wajar agar tabel dan grafik
    tidak terlalu melebar.

**Sidebar:**

-   Logo dan nama toko di bagian atas.
-   Pemilih outlet jika fitur multi-outlet tersedia.
-   Menu dikelompokkan:
    -   Ringkasan: Dashboard
    -   Operasional: Transaksi, Produk & Stok, Pembelian
    -   Analitik: Laporan Penjualan, Laporan Pembelian, Laba Rugi, Biaya
        Operasional
    -   Pengaturan: Pengguna, Peran & Hak Akses, Pengaturan Toko
-   Profil pengguna dan tombol keluar di bagian bawah.
-   Gunakan active state berbentuk rounded pill/card dengan aksen
    primary.
-   Submenu dibuka dengan animasi pendek dan indikator chevron.
-   Ikon harus konsisten dan memiliki label; jangan mengandalkan ikon
    saja.

**Mobile/tablet:**

-   Sidebar berubah menjadi drawer atau navigasi bawah untuk aksi utama.
-   Tabel dapat digulir horizontal atau diubah menjadi kartu pada layar
    kecil.
-   Filter dan tombol aksi harus tetap mudah disentuh.

### 4.2 Dashboard overview

Buat halaman dashboard yang terasa informatif dalam sekali lihat.

**Header:** - Sapaan: "Selamat pagi, \[Nama\]". - Deskripsi singkat:
"Berikut ringkasan aktivitas toko Anda." - Filter periode. - Aksi cepat:
"Buat Transaksi" atau "Tambah Produk" sesuai permission.

**Kartu metrik:** - Total Penjualan. - Jumlah Transaksi. - Produk
Terjual. - Stok Menipis. - Outlet Aktif (jika relevan).

Setiap kartu berisi label, angka besar, indikator perubahan periode jika
datanya tersedia, dan ikon sederhana. Gunakan warna aksen secukupnya.
Jangan menampilkan persentase pertumbuhan palsu.

**Area analitik:** - Grafik penjualan berdasarkan periode. - Ringkasan
metode pembayaran jika data tersedia. - Produk terlaris. - Aktivitas
transaksi terbaru. - Ringkasan stok yang perlu diperhatikan.

Pastikan grafik memiliki tooltip, label yang terbaca, empty state, dan
fallback jika data belum tersedia.

### 4.3 Halaman laporan laba rugi

Screenshot kedua menunjukkan halaman Laporan Laba Rugi dengan elemen:
rentang laporan, penjualan bersih, HPP, laba kotor, biaya operasional,
laba bersih, estimasi nilai persediaan, biaya operasional per kategori,
dan arus kas estimasi.

Pertahankan informasi dan logika tersebut, tetapi tata ulang menjadi
lebih jelas:

1.  **Page header:** "Laporan Laba Rugi" dan deskripsi singkat.
2.  **Filter periode:** date range picker yang jelas, tombol terapkan,
    dan opsi rentang cepat bila didukung.
3.  **Kartu ringkasan utama:** Penjualan Bersih, HPP, Laba Kotor, Biaya
    Operasional, Laba Bersih.
4.  **Panel pendukung:** Estimasi Nilai Persediaan dan Biaya Operasional
    per Kategori.
5.  **Arus kas estimasi:** Kas Masuk, Kas Keluar, dan Selisih Kas.
6.  **Tabel/detail transaksi:** tampilkan jika tersedia pada
    implementasi saat ini atau memang menjadi bagian roadmap.

**Penting untuk akurasi data:** - Beri label "Estimasi" pada nilai yang
memang estimasi. - Bedakan data nol, data kosong, dan data yang belum
tersedia. - Jangan mengubah rumus HPP, laba kotor, laba bersih, atau
arus kas hanya demi tampilan. - Jelaskan sumber perhitungan melalui
tooltip/helper text. - Status langganan kedaluwarsa sebaiknya menjadi
banner yang jelas dan tidak menutupi konten.

### 4.4 Komponen UI yang perlu distandarkan

Buat reusable components untuk:

-   AppShell, Sidebar, Topbar, FloatingNavbar.
-   PageHeader, Breadcrumbs, OutletSwitcher.
-   StatCard, ChartCard, DataTable.
-   SearchInput, DateRangePicker, FilterBar.
-   PrimaryButton, SecondaryButton, IconButton.
-   Badge, StatusPill, Tooltip.
-   Dropdown, Modal, Drawer, Tabs.
-   Toast, AlertBanner, EmptyState, LoadingSkeleton.
-   FormField, Select, Checkbox, Toggle.
-   Pagination dan TableToolbar.

Setiap komponen harus memiliki state default, hover, focus, active,
disabled, loading, success, dan error jika relevan.

------------------------------------------------------------------------

## 5. Sistem animasi: GSAP, Motion, dan Lenis

Gunakan ketiga library secara terarah. Jangan menjalankan semua efek di
semua komponen.

### 5.1 GSAP

Gunakan **GSAP** untuk animasi yang membutuhkan timeline atau pengaturan
urutan:

-   Hero headline dan CTA masuk secara stagger.
-   Ilustrasi toko muncul dengan gerakan bertahap.
-   Floating cards mengambang dengan gerakan sangat kecil.
-   Scroll-triggered reveal untuk section landing page.
-   Transisi dekoratif pada showcase produk.

Gunakan `gsap.context()` dan cleanup/revert saat komponen dilepas. Untuk
React, integrasikan dengan lifecycle yang sesuai (misalnya
`useLayoutEffect` atau `useGSAP` jika plugin tersebut memang tersedia di
proyek). Jangan membuat ScrollTrigger untuk setiap elemen kecil.

### 5.2 Motion (Framer Motion / Motion)

Gunakan Motion untuk interaksi UI sehari-hari:

-   Hover dan tap pada tombol/kartu.
-   Dropdown dan accordion.
-   Drawer/sidebar.
-   Modal dan toast.
-   Pergantian tab dan state komponen.
-   Layout transition sederhana.

Pilih satu pendekatan Motion yang sesuai dengan versi dependency proyek.
Hindari menumpuk animasi Motion dan GSAP pada elemen yang sama.

### 5.3 Lenis

Gunakan **Lenis** untuk smooth scrolling pada landing page dan halaman
marketing yang panjang.

-   Integrasikan dengan requestAnimationFrame sesuai dokumentasi versi
    yang dipakai.
-   Sinkronkan dengan GSAP ScrollTrigger jika keduanya digunakan.
-   Pertimbangkan untuk tidak mengaktifkan smooth scrolling pada area
    dashboard yang banyak tabel, form, dan interaksi intensif.
-   Hormati `prefers-reduced-motion`.
-   Pastikan scrolling tetap nyaman pada touch device dan tidak
    mengganggu aksesibilitas.

### 5.4 Prinsip motion

  Interaksi             Durasi acuan Karakter
  ---------------- ----------------- ------------------------
  Hover tombol           150--220 ms Cepat, subtle
  Dropdown               160--220 ms Fade + slide
  Modal                  180--260 ms Fade + scale kecil
  Kartu hero             500--900 ms Ease lembut
  Section reveal         450--700 ms Fade + translate kecil
  Floating 3D        3--6 detik/loop Pelan dan halus

-   Gunakan transform dan opacity agar animasi lebih ringan.
-   Hindari animasi layout mahal secara terus-menerus.
-   Tidak semua elemen perlu dianimasikan.
-   Sediakan reduced-motion mode: nonaktifkan parallax, floating loop,
    dan scroll reveal yang tidak penting.

------------------------------------------------------------------------

## 6. Ilustrasi 3D toko: ringan dan terukur

Efek 3D merupakan elemen identitas di landing page, bukan beban utama
aplikasi.

**Prioritas implementasi:**

1.  Pilihan paling ringan: ilustrasi 3D bergaya isometrik dalam format
    WebP/AVIF dengan animasi CSS.
2.  Pilihan menengah: beberapa layer SVG/PNG yang diberi transform untuk
    menciptakan kedalaman.
3.  Pilihan lebih interaktif: Three.js atau React Three Fiber hanya jika
    benar-benar diperlukan dan ukuran bundle dapat dijaga.

**Batasan yang disarankan:**

-   Muat aset hero dengan ukuran responsif.
-   Lazy-load aset 3D yang tidak langsung terlihat.
-   Gunakan fallback gambar statis pada perangkat lemah atau
    reduced-motion.
-   Batasi jumlah objek, material, dan efek pencahayaan.
-   Hindari shadow real-time dan post-processing berat.
-   Jangan memblokir render konten utama karena model 3D.
-   Uji pada laptop kelas menengah dan ponsel Android kelas entry-level.

------------------------------------------------------------------------

## 7. Responsivitas dan aksesibilitas

Pastikan tampilan bekerja pada lebar layar:

-   Mobile kecil: 360 px.
-   Mobile umum: 390--430 px.
-   Tablet: 768 px.
-   Laptop: 1280 px.
-   Desktop besar: 1440 px ke atas.

Checklist:

-   Tidak ada horizontal overflow pada halaman.
-   Tombol dan target sentuh minimal sekitar 44 × 44 px.
-   Kontras teks memenuhi standar aksesibilitas yang layak (target WCAG
    AA).
-   Semua input memiliki label.
-   Fokus keyboard terlihat jelas.
-   Dialog memiliki focus management dan dapat ditutup dengan Escape.
-   Ikon dekoratif disembunyikan dari screen reader; ikon aksi memiliki
    accessible name.
-   Status tidak disampaikan hanya melalui warna.
-   Tabel memiliki header kolom yang jelas.
-   Reduced motion dihormati.

------------------------------------------------------------------------

## 8. Arsitektur implementasi dan aturan menjaga fitur lama

Sebelum mengubah kode, audit struktur proyek:

1.  Identifikasi framework, routing, sistem autentikasi, API, state
    management, dan library UI yang sudah digunakan.
2.  Inventarisasi seluruh halaman, komponen, endpoint, dan
    role/permission.
3.  Catat alur utama: login, pilih outlet, transaksi, produk, stok,
    pembelian, laporan, pengaturan, dan billing.
4.  Ambil screenshot baseline setiap halaman penting.
5.  Buat design tokens dan komponen dasar terlebih dahulu.
6.  Redesign bertahap per layout/halaman, bukan mengganti semua logic
    sekaligus.
7.  Pertahankan nama field API dan kontrak backend yang sudah berjalan.
8.  Uji permission untuk setiap role; menu yang disembunyikan di UI
    tidak boleh menjadi satu-satunya lapisan keamanan.
9.  Pastikan semua tombol memiliki aksi nyata. Jangan membuat CTA
    dekoratif yang tidak berfungsi.
10. Jangan menampilkan data dummy sebagai data bisnis asli di
    production.

### Struktur folder (contoh, sesuaikan dengan proyek)

``` text
src/
  components/
    ui/
      Button/
      Badge/
      Card/
      Modal/
      Tooltip/
      Input/
    navigation/
      FloatingNavbar/
      Sidebar/
      MobileNavigation/
    dashboard/
      StatCard/
      ChartCard/
      DataTable/
      PageHeader/
  layouts/
    MarketingLayout/
    DashboardLayout/
  pages/
    marketing/
    dashboard/
    transactions/
    products/
    purchases/
    reports/
    settings/
  animations/
    gsap/
    motion/
  styles/
    tokens.css
    globals.css
  hooks/
  lib/
```

Struktur ini hanya referensi. Ikuti pola arsitektur proyek yang sudah
ada apabila lebih sesuai.

------------------------------------------------------------------------

## 9. Performance budget

Targetkan pengalaman yang cepat dan stabil, bukan sekadar animasi yang
terlihat mewah.

-   Hindari dependency baru jika fungsi yang sama sudah tersedia.
-   Pecah bundle halaman marketing dan dashboard bila routing mendukung.
-   Lazy-load chart dan komponen berat.
-   Optimalkan gambar ke WebP/AVIF.
-   Gunakan font subset atau strategi font loading yang efisien.
-   Hindari layout shift ketika font, gambar, atau grafik dimuat.
-   Gunakan skeleton hanya untuk konten yang benar-benar sedang dimuat.
-   Animasi utama mengutamakan transform dan opacity.
-   Pantau ukuran bundle setelah menambahkan GSAP, Motion, Lenis, atau
    3D library.
-   Uji Core Web Vitals dan performa pada perangkat mobile.

**Sasaran kualitas:** halaman tetap cepat digunakan meskipun animasi
aktif. Jika efek visual menurunkan responsivitas, kurangi
efeknya---jangan mengorbankan fungsi POS.

------------------------------------------------------------------------

## 10. Urutan pengerjaan yang direkomendasikan

### Phase 1 --- Audit dan fondasi

-   Audit kode dan alur produk.
-   Petakan halaman dan permission.
-   Buat design tokens.
-   Tentukan font, ikon, radius, shadow, spacing, dan komponen dasar.

### Phase 2 --- Landing page

-   Floating pill navbar.
-   Hero dengan ilustrasi toko 3D ringan.
-   Feature sections.
-   Product showcase.
-   Pricing, FAQ, CTA, dan footer.
-   Implementasi GSAP, Motion, dan Lenis secara terukur.

### Phase 3 --- Dashboard shell

-   Redesign sidebar/topbar.
-   Responsive navigation.
-   Page header dan layout konten.
-   Reusable cards, forms, table, modal, toast, dan alert.

### Phase 4 --- Halaman inti

-   Dashboard overview.
-   Transaksi.
-   Produk & stok.
-   Pembelian.
-   Laporan penjualan/pembelian.
-   Laba rugi dan biaya operasional.
-   Pengaturan, pengguna, profil, dan billing.

### Phase 5 --- QA dan penyempurnaan

-   Uji semua alur utama.
-   Uji role dan permission.
-   Uji responsive.
-   Uji reduced motion.
-   Uji performa dan aksesibilitas.
-   Perbaiki empty state, error state, loading state, dan edge case.

------------------------------------------------------------------------

## 11. Acceptance criteria

Redesign dapat dianggap selesai jika:

-   [ ] Landing page memiliki identitas visual baru yang konsisten.
-   [ ] Navbar marketing berbentuk floating pill dan responsif.
-   [ ] Hero menampilkan ilustrasi toko 3D yang ringan atau fallback
    visual yang setara.
-   [ ] GSAP digunakan untuk sequence/scroll animation yang memang
    membutuhkannya.
-   [ ] Motion digunakan untuk interaksi komponen UI.
-   [ ] Lenis hanya digunakan pada area yang sesuai dan tidak mengganggu
    dashboard.
-   [ ] Dashboard dan halaman laporan memiliki hierarki informasi yang
    jelas.
-   [ ] Semua halaman inti tetap dapat diakses sesuai role.
-   [ ] Tidak ada fungsi transaksi, stok, pembelian, laporan, atau
    billing yang rusak.
-   [ ] Data dan perhitungan tetap berasal dari backend yang benar.
-   [ ] Layout berfungsi pada mobile, tablet, dan desktop.
-   [ ] Reduced motion dan keyboard navigation didukung.
-   [ ] Tidak ada animasi berat yang menghambat penggunaan POS.
-   [ ] Tidak ada tombol palsu, link kosong, atau angka/testimoni
    fiktif.

------------------------------------------------------------------------

## 12. Prompt implementasi untuk AI coding assistant

Gunakan brief ini sebagai arahan utama saat meminta AI coding assistant
mengerjakan redesign:

> Bertindaklah sebagai Senior Product Designer dan Senior Frontend
> Engineer. Redesign aplikasi Stronex POS milik tim Root Squad secara
> menyeluruh berdasarkan brief ini dan struktur kode yang sudah ada.
>
> Mulai dengan mengaudit proyek: framework, routing, komponen, styling,
> API, autentikasi, state management, role/permission, dan seluruh
> halaman. Jangan langsung menghapus atau menulis ulang logic bisnis.
>
> Bangun SATU design system global bright modern SaaS yang diterapkan konsisten ke setiap halaman dan route—marketing, autentikasi, POS/kasir, transaksi, produk, stok, pembelian, pelanggan, multi-outlet, laporan, pengguna, pengaturan, profil, billing, serta halaman sistem yang memang tersedia. Keseragaman berarti bahasa visual yang sama, bukan memaksakan layout atau susunan konten yang sama pada semua halaman. Setiap area harus tetap dioptimalkan sesuai pekerjaan penggunanya. Bangun design system bright modern SaaS dengan warna primary ungu
> `#625BEB`, aksen mint `#36C9A5`, sky `#67B9F7`, peach `#FFB78D`,
> background `#F7F8FC`, surface putih, tipografi modern, radius lembut,
> dan shadow tipis.
>
> Redesign landing page dengan floating pill navbar, hero yang kuat,
> ilustrasi toko 3D ringan, CTA yang jelas, feature sections, product
> showcase, pricing, FAQ, dan footer. Buat dashboard dengan navigasi
> yang rapi, sidebar responsif, kartu metrik, grafik, tabel, filter, dan
> halaman laporan yang mudah dibaca.
>
> Terapkan GSAP untuk timeline dan scroll animation yang kompleks,
> Motion untuk interaksi komponen, serta Lenis untuk smooth scrolling
> pada landing page bila sesuai. Jangan menumpuk beberapa library pada
> elemen yang sama. Hormati `prefers-reduced-motion`, optimalkan bundle,
> dan sediakan fallback untuk perangkat lemah.
>
> Pertahankan seluruh fungsi yang sudah ada: autentikasi, transaksi,
> produk, stok, pembelian, multi-outlet, laporan, billing, API,
> database, dan hak akses. Jangan membuat data, testimoni, angka, atau
> fitur fiktif. Semua tombol harus berfungsi.
>
> Kerjakan secara bertahap. Setelah setiap tahap, jalankan
> pemeriksaan/build/test yang tersedia, perbaiki error, dan laporkan
> file yang diubah serta fitur yang sudah diverifikasi. Prioritaskan
> kualitas UI, aksesibilitas, responsivitas, performa, dan kestabilan
> operasional POS.

------------------------------------------------------------------------

## 13. Catatan keputusan desain

-   **Stronex tetap menjadi nama produk.** Root Squad adalah nama
    tim/peserta kompetisi, bukan pengganti nama aplikasi kecuali
    diputuskan lain.
-   Screenshot lama dipakai sebagai referensi struktur dan fitur yang
    sudah terlihat, bukan sebagai batasan visual.
-   Fitur yang tidak terlihat pada screenshot harus diverifikasi dari
    source code sebelum didesain ulang.
-   Label trial, harga, status langganan, dan klaim produk harus
    mengikuti kondisi sistem sebenarnya.
-   Tujuan akhir adalah aplikasi POS yang cantik untuk presentasi lomba
    sekaligus tetap nyaman dipakai untuk operasional toko sehari-hari.
