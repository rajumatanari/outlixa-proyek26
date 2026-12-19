# 🛒 Stronex

> **Stronex — Smart Business for Every Outlet.**
> SaaS POS untuk Toko, Cafe, Multi Outlet: satu aplikasi dipakai banyak outlet/branch, tiap outlet punya banyak pengguna dengan hak akses rinci, sistem berbayar per bulan — trial sampai verifikasi pembayaran.

---

## ✨ Apa Saja Isinya?

| Fitur | Penjelasan Singkat |
|---|---|
| 🏪 **Multi-Toko** | Satu website menampung banyak toko. Data tiap toko terisolasi lewat kolom `id_toko` — sudah **diuji nyata** tidak ada kebocoran antar tenant. |
| 👥 **Multi-Pengguna & Hak Akses** | Grup (Developer, admin, OP, KASIR, atau buat sendiri) dengan matriks izin **Tampil / Simpan / Ubah / Hapus** per menu & submenu. |
| 💳 **Berbayar (SaaS)** | Trial 14 hari → invoice bulanan otomatis/manual → toko upload bukti transfer → superadmin verifikasi → langganan diperpanjang 30 hari. Telat bayar? Transaksi terkunci otomatis. |
| 🧾 **Kasir Cepat** | Grid barang yang bisa dicari, keranjang dengan diskon % per item, preset uang & kembalian live, 4 metode bayar, cetak struk. |
| 🛍️ **Pembelian** | Pilih supplier, stok bertambah otomatis, harga modal ikut ter-update, plus pengingat untuk review Setting Harga (warisan alur aplikasi lama). |
| 💰 **Setting Harga Draft→Terapkan** | Ubah harga masuk draft dulu, baru diaktifkan lewat tombol *Terapkan* — semua tercatat di histori harga. |
| 📊 **Laporan + QR Code** | Ringkasan harian/bulanan/tahunan/seluruhnya, grafik tren 12 bulan, cetak PDF berkop identitas toko dan **QR Code verifikasi**. |
| 📦 **Penyetokan** | Catat barang masuk manual beserta stok tersisa & total. |
| ⚙️ **Manajemen Menu Dinamis** | Menu & submenu sidebar diambil dari database, bisa diubah urutannya dengan drag & drop (MetisMenuJS akordeon — satu dibuka, lainnya kuncup). |
| 🌗 **Mode Terang/Gelap** | Toggle tema di semua halaman, kontras WCAG AA. |
| 📲 Drawer Geser Mobile | Sidebar POS & platform bisa dibuka/ditutup dengan geser dari tepi kiri (ala Android), posisi ikut jari, ambang kecepatan saat dilepas. |
| 🃏 DataTable List Mobile | Tabel berubah jadi list kartu di layar kecil; desktop tetap tabel dengan sort/filter/pagination. |
| 🔐 **File Upload Aman** | Foto barang & bukti transfer disimpan di luar folder publik (`upload_data/`), dilayani via API dengan proteksi path-traversal + CORS. |

---

## 🔑 Akun Awal

Akun lokal yang aktif:

| Peran | Email | Password | Halaman |
|---|---|---|---|
| Super Admin Platform | `superadmin@stronex.test` | `e6a406efac6193d3d2b0b5060728c7a3` | `/masuk-pengelola` |
| Pemilik Toko Demo (Developer) | `owner@toko-demo.test` | `bb563e1963b42b0169dd26332d479fbb` | `/login` |

Password juga tersimpan di `../backend_go/.env` (`SEED_SUPERADMIN_PASSWORD`,
`SEED_DEMO_PASSWORD`; gitignored, chmod 600).

Untuk instalasi baru, isi `SEED_SUPERADMIN_PASSWORD` dan `SEED_DEMO_PASSWORD`
(minimal 12 karakter) di `../backend_go/.env`, lalu jalankan dari folder ini:

```bash
bun run db:seed    # paket, menu, hak akses, superadmin, toko demo (idempotent)
```

> Kamu juga bisa daftar toko baru lewat halaman **Register** — otomatis dapat trial 14 hari paket Pro.

---

## 🚀 Cara Menjalankan

**Prasyarat:** Bun, backend Go berjalan (lihat `../backend_go/README.md`), dan MariaDB aktif untuk seed/alat DB.

Frontend murni tanpa akses DB. Semua data lewat proxy `/api/*` ke `BACKEND_URL`.

```bash
# 1. ENV frontend (gitignored, chmod 600)
cp .env.example .env.local
#    Isi .env.local:
#    NODE_ENV=production
#    PORT=3014
#    BACKEND_URL="http://127.0.0.1:8081"   # samakan dengan PORT di ../backend_go/.env

# 2. Pasang dependencies (sekali saja)
bun install

# 3. Build + jalankan (rewrite /api/* dibaca dari BACKEND_URL saat build)
bun run build
bun run start        # http://localhost:3014

# Opsional: seed data awal (butuh DATABASE_URL + SEED_* di ../backend_go/.env)
bun run db:seed
```

Di server lokal ini layanan dikelola systemd (`stronex-backend.service` :8081 dan
`stronex-frontend.service` :3014). Setelah build ulang: `sudo systemctl restart stronex-frontend`.

Skrip lain:

```bash
bun run build       # Build produksi
bun run db:studio   # Buka Drizzle Studio untuk intip data
```

### ⏰ Cron Harian (opsional tapi disarankan)

Daftarkan di Windows Task Scheduler / crontab supaya status langganan & invoice diperbarui otomatis:

```
curl -H "x-cron-secret: ISI_CRON_SECRET" http://localhost:3014/api/cron/kedaluwarsa
```

Bisa juga dipicu manual dari panel Platform.

---

## ⚙️ Konfigurasi ENV

Frontend hanya memegang ENV publik/server-ringan; semua secret backend ada di
`../backend_go/.env`. Validasi Zod fail-fast ada di [`src/config/env.ts`](src/config/env.ts):

| File | Isi | Ikut Git? |
|---|---|---|
| `.env.example` | Template tanpa secret | ✅ ya |
| `.env.local` | ENV lokal: `NODE_ENV`, `PORT`, `BACKEND_URL`, `NEXT_PUBLIC_*` (chmod 600) | ❌ tidak |
| `.env.development` / `.env.production` | Opsional, override per environment | ❌ tidak |

Variabel frontend: `PORT`, `NODE_ENV`, `BACKEND_URL`, `NEXT_PUBLIC_APP_NAME`,
`NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_TIMEZONE`, `NEXT_PUBLIC_CONTACT_EMAIL`.
Tidak ada `DATABASE_URL`/`JWT_SECRET`/`CRON_SECRET` di frontend. Semua nilai sensitif
hanya di `backend_go/.env`: `DATABASE_URL`, `JWT_SECRET`, `CRON_SECRET`,
`ALLOWED_ORIGINS`, `TRUSTED_PROXIES`, `COOKIE_SECURE`, `UPLOAD_PATH`,
`MAX_UPLOAD_SIZE`, `TRIAL_DAYS`, `PORT`, dan `SEED_*`.

`BACKEND_URL` dibaca `next.config.mjs` saat build; jalankan `bun run build` ulang
setelah mengubahnya. Deployment lokal: build lalu
`sudo systemctl restart stronex-frontend` (frontend `:3014`, backend `:8081`).

---

## 🗄️ Struktur Database (29 Tabel)

Database **`stronex_pos_online`** (MariaDB, utf8mb4) terbagi dua lapisan. Skema lengkap ada di [`src/drizzle/schema.ts`](src/drizzle/schema.ts).

### Lapisan SaaS (7 tabel) — urusan langganan & platform

| Tabel | Fungsinya |
|---|---|
| `saas_paket` | Paket langganan (Basic Rp49rb, Pro Rp99rb, Business Rp199rb/bulan) beserta batas user/barang & daftar fitur. |
| `saas_toko` | Identitas tiap toko pelanggan: nama, slug unik, email owner, status TRIAL/AKTIF/SUSPENDED. |
| `saas_langganan` | Riwayat langganan: mulai, berakhir, status, paket. |
| `saas_invoice` | Tagihan bulanan: nomor `INV-YYYYMM-0001`, periode, jatuh tempo, status pembayaran, file bukti transfer. |
| `saas_rekening` | Rekening bank tujuan pembayaran yang tampil ke toko. |
| `saas_admin_platform` | Akun superadmin Stronex — tidak terikat toko manapun. |
| `saas_log_aktivitas` | Jejak audit aksi penting level platform. |

### Lapisan POS (21 tabel) — warisan SQLite lama

Semua tabel punya kolom tambahan **`id_toko`** sebagai penanda milik siapa.

- **Pengguna & Hak Akses**: `stronex_pengguna` (login via email, password bcrypt), `_grup_pengguna`, `_grup_pengguna_hak_akses` (matriks 4 izin per menu), `_pengguna_hak_akses`, `_identitas` (kop struk/laporan).
- **Barang & Harga**: `_barang`, `_satuan`, `_kategori_barang`, `_harga` (aktif), `_harga_temp` (draft), `_histori_harga`.
- **Transaksi**: `_penjualan` (+detail), `_pembelian` (+detail) — detail menyimpan harga modal saat itu.
- **Supplier & Stok**: `_supplier`, `_penyetokkan` (+detail).
- **Histori Cetak**: `_historiprint_pemasukan/_pengeluaran/_gantishift`.

---

## 📁 Struktur Folder

```
Stronex_POS_SaaS/
├── plan.md · progress.md            ← blueprint & tracker kemajuan proyek
├── design-system/stronex/           design system (hasil skill ui-ux-pro-max)
├── drizzle.config.ts · .env.example
├── upload_data/                     ← file upload DI LUAR public (aman)
│   ├── barang/                      ← foto barang
│   └── bukti-bayar/                 ← bukti transfer invoice
└── src/
    ├── proxy.ts                     guard /pos /platform /billing
    ├── config/env.ts                validasi ENV terpusat (Zod)
    ├── drizzle/                     schema.ts (29 tabel), relations.ts, seed.ts
    ├── lib/
    │   ├── db.ts                    Drizzle client + pool MySQL
    │   ├── auth.ts                  JWT, bcrypt, chain hash legacy
    │   ├── tenant.ts                isolasi tenant + cek langganan
    │   ├── menu.ts                  izin 4 aksi & tree menu dari DB
    │   ├── queries.ts               helper TanStack Query (useApiList, ambilJson)
    │   ├── upload.ts                penyimpanan aman upload_data/
    │   ├── services/billing.ts      invoice, perpanjangan, log aktivitas
    │   ├── format.ts                rupiah & tanggal WIB (moment-timezone)
    │   ├── kode-generator.ts        JUAL-/BELI-/SUP-/BRG-/PRN- per toko
    │   └── validators/              skema zod (auth, master data)
    ├── components/
    │   ├── ui/                      GlassCard/Modal/Button, DataTable (TanStack),
    │   │                            FlatpickrCalendar, QrCode, ThemeToggle,
    │   │                            ImageUpload (CompressorJS), Skeleton set, swal
    │   ├── pos/                     Sidebar MetisMenuJS, KasirPOS, keranjang, struk,
    │   │                            pengguna, hak akses, setting harga, laporan…
    │   └── platform/                TokoManager, PaketManager, InvoiceManager, dll
    └── app/
        ├── page.tsx                 landing (JSON-LD terpasang)
        ├── pricing/                 harga dinamis dari database
        ├── not-found.tsx · error.tsx
        ├── sitemap.ts · robots.ts · manifest.ts · icon.svg
        ├── (auth)/login · register
        ├── (pos)/pos/               dashboard, barang, kategori, satuan, supplier,
        │                            penjualan (kasir+riwayat+ganti shift), pembelian,
        │                            setting-harga, penyetokkan, laporan/*, pengguna,
        │                            hak-akses, identitas, menu, billing, profile
        ├── (platform)/platform/     dashboard MRR, kelola toko, paket, invoice &
        │                            verifikasi, rekening, log aktivitas
        └── api/                     auth, barang, kasir, penjualan, pembelian,
                                      penyetokkan, setting-harga, laporan,
                                      histori-print, billing, file (CORS),
                                      platform/*, cron/kedaluwarsa
```

---

## 🧰 Library yang Dipakai

| Library | Buat Apa |
|---|---|
| **Next.js 15** + TypeScript | Fullstack framework (frontend + API routes) |
| **Tailwind CSS** | Styling glassmorphism + mode gelap (`darkMode: class`) |
| **Drizzle ORM** + mysql2 | Akses MariaDB yang type-safe |
| **Zod** | Validasi input client & server |
| **React Hook Form** + resolvers | Form yang ringan & enak |
| **jsonwebtoken** + **jose** | Sesi JWT cookie httpOnly (jose untuk Edge Middleware) |
| **bcryptjs** | Hash password |
| **moment-timezone** | Waktu tampil WIB, tersimpan UTC |
| **SweetAlert2** | Konfirmasi hapus & toast notifikasi |
| **Animate.css** | Animasi modal/kartu/widget statistik |
| **Flatpickr** | Kalender single/range/month locale Indonesia |
| **FontAwesome** | Semua ikon |
| **@tanstack/react-table** | Tabel desktop: sort/filter/pagination + empty state |
| **@tanstack/react-query** | Cache data seluruh CRUD: `useApiList`/`useMutation` + invalidate otomatis setelah simpan/hapus |
| **CompressorJS** | Kompres gambar saat upload (dropdown ukuran asli vs kompres; kalau hasil malah lebih besar, pakai asli) |
| **Recharts** | Grafik tren dashboard & laporan |
| **qrcode** | QR verifikasi pada laporan cetak |
| **MetisMenuJS** | Sidebar akordeon (satu dibuka, lainnya kuncup) |
| **SortableJS** | Drag & drop sortir menu |
| **next-themes** | Toggle terang/gelap tanpa FOUC |
| **Hook `useDrawerGeser`** | Geser drawer mobile ala Android di sidebar POS & platform (share hook di `src/hooks/useDrawerGeser.ts`) |

---

## 🕐 Riwayat Pengembangan

Semua dikerjakan pada **22 Agustus 2026** dalam 9 sesi — dari analisis sampai jadi:

1. **Perencanaan** — ekstraksi 19 tabel SQLite lama + pola hak aksesnya; tech stack final; design system glassmorphism via skill ui-ux-pro-max; susun `plan.md` & `progress.md`.
2. **Build pertama** — scaffold Next.js 15, 28 tabel terpush ke MariaDB, seed data, auth end-to-end (register → trial otomatis → login → dashboard), landing/pricing/login/dashboard.
3. **Fase 1 tuntas** — sidebar MetisMenuJS akordeon dari tabel `saas_menu`, manajemen menu drag & drop, matriks izin Tampil/Simpan/Ubah/Hapus per grup, dashboard bergrafik + widget animasi.
4. **Fase 2 tuntas** — CRUD Barang/Kategori/Satuan/Supplier dengan komponen reusable; foto terkompresi CompressorJS.
5. **Fase 3 tuntas** — kasir penjualan + struk cetak, pembelian stok otomatis, hapus transaksi dengan rollback stok, riwayat filter tanggal, penyetokan.
6. **Fase 4 tuntas** — Setting Harga draft→terapkan persis alur lama; library qrcode ditambahkan.
7. **Fase 5 tuntas** — Laporan Penjualan & Pembelian dengan QR verifikasi + histori print; custom 404.
8. **Fase 6 tuntas** — Billing SaaS penuh: upload bukti bayar, cron kedaluwarsa, panel platform lengkap, enforcement akun telat bayar.
9. **Finishing** — CRUD Pengguna/Grup, Identitas Toko, error page, sitemap/robots/manifest, JSON-LD, uji isolasi tenant lulus. **Build produksi: 58 route.**

---

## ⚠️ Sebelum Go-Live

- Isi `backend_go/.env` (salin dari `.env.example`): `DATABASE_URL`, `JWT_SECRET`, `CRON_SECRET`, `ALLOWED_ORIGINS` (origin produksi), `COOKIE_SECURE=true`. Isi `website/.env.local` (salin dari `.env.example`): `BACKEND_URL` ke backend produksi, `PORT`, dan `NEXT_PUBLIC_SITE_URL`; build ulang frontend setelah ganti `BACKEND_URL`.
- Matikan/hapus **toko demo** & akun demo.
- Isi **rekening pembayaran asli** dari panel Platform (default seed masih nonaktif/sampel).
- Jalankan cron harian (lihat atas) agar status langganan & invoice berjalan sendiri.
- Audit Lighthouse final dilakukan setelah deploy ke URL publik.

---

*Dibuat dengan ❤️ oleh Stronex — © 2026*

