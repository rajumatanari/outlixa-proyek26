# 📋 PLAN — Stronex (Web SaaS Multi-Toko)

> **Proyek**: Migrasi MediaSoft POS Standalone (Android + SQLite) → **Stronex** (Website SaaS)
> **Dibuat**: 22 Agustus 2026
> **Status**: Aktif — Fase 0–8 selesai (rincian di `progress.md`); hardening ENV + TanStack Query selesai Oktober 2026

---

## 1. Ringkasan Proyek

Mengubah aplikasi POS Android standalone berbasis SQLite menjadi **aplikasi website SaaS bernama "Stronex"** yang:

| Aspek | Keterangan |
|---|---|
| **Multi-Toko (Tenant)** | 1 web menampung banyak toko; data setiap toko terisolasi |
| **Multi-User per Toko** | Banyak pengguna dengan grup & hak akses per menu (pola lama dipertahankan) |
| **Berbayar (Subscription)** | Paket bulanan, trial, invoice otomatis, verifikasi pembayaran — semua datanya dari database |
| **Database** | **MariaDB 10.11.18** (Laragon), seluruh tabel diambil dari SQLite `sistem_pos.db` |
| **Frontend+Backend** | Next.js Fullstack + TypeScript |

---

## 2. Analisis Sistem Lama (Sumber Migrasi)

**Sumber**: `F:\Riko\Proyek Android Studio\MediaSoft_POS_Android_Studio\sistem_pos.db`

### 2.1 Daftar Tabel SQLite (19 tabel + metadata)

#### Master Data
| Tabel | Kolom Utama | Catatan |
|---|---|---|
| `mediasoft_pengguna` | nama_pengguna (PK), kata_sandi, nama_lengkap, tgl_wkt_simpan, tgl_wkt_edit, status_user (`Aktif`), terakhir_login | Login: `status_user='Aktif'`, update `terakhir_login` |
| `mediasoft_grup_pengguna` | nama_grup (PK) | Grup terdata: OP, KASIR, admin, superadmin, Developer |
| `mediasoft_grup_pengguna_hak_akses` | id, nama_grup, menu_code, status | UNIQUE(nama_grup, menu_code) |
| `mediasoft_pengguna_hak_akses` | id, kd_hak, status, nama_pengguna | Hak akses individual |
| `mediasoft_identitas` | kode (PK), namatoko, alamattoko, nomortelptoko, nomorwaowner, alamatemailowner | Identitas toko untuk struk/laporan |

#### Barang & Inventory
| Tabel | Kolom Utama |
|---|---|
| `mediasoft_barang` | kd_barang (PK varchar 25), nama_barang, foto_barang, deskripsi_barang, stok, kd_satuan, kd_kategori_barang, jenis_transaksi (`INCOME`), nama_pengguna, tgl_wkt_simpan/ubah |
| `mediasoft_satuan` | kd_satuan (AI PK), nama_satuan |
| `mediasoft_kategori_barang` | kd_kategori_barang (AI PK), kategori_barang |
| `mediasoft_harga` | kd_barang (PK), harga_barang, potongan, harga_modal — **harga aktif** |
| `mediasoft_harga_temp` | kd_harga_temp (AI PK), kd_barang, harga_barang, harga_modal, potongan, nama_pengguna — **draft harga** |
| `mediasoft_histori_harga` | kd_histori_harga (AI PK), tgl_penetappan, kd_barang, harga_modal, harga_jual, disc |

#### Transaksi
| Tabel | Kolom Utama |
|---|---|
| `mediasoft_penjualan` | kd_tansaksi_jual (PK), tgl_wkt_transaksi, deskripsi, username_transaksi, total_qty, sub_total, yang_dibayar, kembalian, jenis_pembayaran (`TUNAI`) |
| `mediasoft_penjualan_detail` | kd_trans_jual_detail (AI PK), kd_tansaksi_jual, kd_barang, harga_modal, harga_jual, qty, disc, harga_disc, total_harga_jual, nama_pengguna, tgl_waktu_input |
| `mediasoft_pembelian` | kd_tansaksi_beli (PK), tgl_wkt_transaksi, deskripsi, kd_suplier, username_transaksi, total_qty, sub_total, yang_dibayar, kembalian |
| `mediasoft_pembelian_detail` | kd_trans_beli_detail (AI PK), kd_tansaksi_beli, kd_barang, harga_beli, qty, disc, harga_disc, total_harga_beli, nama_pengguna, tgl_waktu_input |

#### Supplier & Penyetokan
| Tabel | Kolom Utama |
|---|---|
| `mediasoft_supplier` | kd_suplier (PK), nama_suplier, alamat_suplier, no_telp_hp, nama_pengguna, tgl simpan/edit |
| `mediasoft_penyetokkan` | kd_penyetokkan (PK), tgl_wkt_nyetok, username_nyetok, total_inputan_nyetok |
| `mediasoft_penyetokkan_detail` | kd_nyetok_detail (AI PK), kd_penyetokkan, kd_barang, qty, stok_tersisa, total_stok, nama_pengguna, tgl_wkt_input |

#### Histori Print
| Tabel | Kolom Utama |
|---|---|
| `mediasoft_historiprint_pemasukan` | kd_print_masuk (PK), tgl_wkt_print, username_print, dari_tanggal, sampai_tanggal |
| `mediasoft_historiprint_pengeluaran` | kd_print_keluar (PK), tgl_wkt_print, username_print, dari_tanggal, sampai_tanggal |
| `mediasoft_historiprint_gantishift` | kd_print_ganti_shift (PK), tgl_wkt_print, username_print |

### 2.2 Fitur Bisnis yang Harus Ikut Migrasi

1. **Alur Setting Harga**: edit → simpan draft (`harga_temp`) → tombol *Terapkan* → upsert ke `harga` aktif + tulis `histori_harga`. Harga modal auto-update saat pembelian.
2. **Penjualan**: keranjang, potongan/diskon item, kembalian, jenis pembayaran (TUNAI dll).
3. **Pembelian**: pilih supplier → item masuk → **stok bertambah otomatis** + update harga modal → notifikasi review Setting Harga.
4. **Hapus transaksi** dengan pengembalian stok otomatis — dikontrol hak akses `nav_hapus_penjualan` / `nav_hapus_pembelian`.
5. **Laporan Penjualan/Pembelian**: ringkasan harian/bulanan/tahunan/seluruhnya + grafik tren bulanan + export PDF + histori print.
6. **Hak Akses per Menu** — 20 kode menu:

```
nav_dashboard, nav_barang, nav_kategori_barang, nav_satuan, nav_supplier,
nav_identitas, nav_profile, nav_pengguna, nav_hak_akses, nav_setting_harga,
nav_penjualan, nav_pembelian, nav_hapus_penjualan, nav_hapus_pembelian,
nav_laporan_pembelian, nav_laporan_penjualan, nav_import_db, nav_reset_data,
nav_export_db, nav_logout
```
> Grup `Developer` bypass semua menu (super access).

7. **Enkripsi password legacy** (untuk kompatibilitas import user lama):
   `MD5 → SHA1 → SHA256 → SHA512 → SHA1` (hex berurutan) — diimplement ulang via Node `crypto`.

---

## 3. Arsitektur Stronex

```
┌─────────────────────────────────────────────────────────────┐
│                    NEXT.JS FULLSTACK (TS)                   │
│                                                             │
│  ┌───────────────┐  ┌───────────────┐  ┌─────────────────┐  │
│  │ (marketing)    │  │ (auth)        │  │ (pos)           │  │
│  │ landing/pricing│  │ login/register│  │ dashboard+toko  │  │
│  └───────────────┘  └───────────────┘  └─────────────────┘  │
│  ┌───────────────┐  ┌────────────────────────────────────┐  │
│  │ (billing)     │  │ (platform) superadmin SaaS          │  │
│  │ invoice toko  │  │ kelola toko/paket/invoice/pembayaran│  │
│  └───────────────┘  └────────────────────────────────────┘  │
│                                                             │
│  API Routes /api/*  + Middleware (session, tenant, langgan) │
└──────────────────────────┬──────────────────────────────────┘
                           │ Drizzle ORM
                ┌──────────▼──────────┐
                │  MariaDB 10.11.18   │
                │  mediasoft_pos_online│
                └─────────────────────┘
```

### Strategi Multi-Tenancy
- **Shared database, shared schema**, isolasi via kolom **`id_toko`** di SEMUA tabel POS (tenant discriminator).
- Setiap query wajib melewati helper `scopedDb(tokoId)` — tidak ada query POS tanpa filter tenant.
- Session JWT membawa `userId`, `tokoId`, `grup`; middleware memvalidasi tiap request.
- Slug toko unik → URL konteks (`/pos/...`) dan identitas tenant.

### Role Platform vs Toko
| Level | Role | Wewenang |
|---|---|---|
| Platform | `PLATFORM_SUPERADMIN` | Kelola semua toko, paket, invoice, verifikasi pembayaran, suspend/aktifkan tenant |
| Toko | Pemilik (Owner) | Semua menu toko + kelola langganan/billing + user & hak akses |
| Toko | admin / OP / KASIR / custom grup | Mengikuti `grup_pengguna_hak_akses` (pola lama) |

---

## 4. Teknologi & Library

| Komponen | Pilihan |
|---|---|
| Framework | **Next.js (App Router) + TypeScript** |
| Styling | **Tailwind CSS** — design system **Glassmorphism** (glass card/modal: `bg-white/10 backdrop-blur-xl border border-white/20`) |
| Animasi | Keyframes sendiri di `globals.css` (kelas kompatibel `animate__*`, pengganti `animate.css` — lihat backend-go.md §7) |
| Form | **React Hook Form** + **Zod** (schema validasi shared client/server) |
| Ikon | **FontAwesome** (`@fortawesome/fontawesome-free`) |
| Tanggal/Waktu | **Flatpickr** (component reusable `<FlatpickrCalendar/>`) + **Moment-Timezone** (zona `Asia/Jakarta` / WIB untuk semua timestamp & laporan) |
| Notifikasi/Dialog | **SweetAlert2** (wrapper reusable: confirm, toast, loading) |
| Loading UX | **Skeleton reusable** (`<Skeleton/>`, `<SkeletonTable/>`, `<SkeletonCard/>`, `<SkeletonStat/>`) |
| Upload Gambar | **CompressorJS** — komponen reusable `<ImageUpload/>`: preview + dropdown perbandingan ukuran **file asli vs hasil kompres**; jika hasil kompres lebih besar (penghematan minus) → pakai file asli tanpa kompresi |
| Tabel Data Desktop | **TanStack Table** (`@tanstack/react-table`) — komponen reusable `<DataTable/>`: sorting/filter/pagination; **jika data kosong → tabel tidak dirender**, tampilkan EmptyState "Data belum ada" |
| State Data Server | **TanStack Query** (`@tanstack/react-query`) — satu `QueryClientProvider` di `components/Providers.tsx`; list via `useApiList()` (`src/lib/queries.ts`), aksi via `useMutation` + `invalidateQueries`; tidak ada `window.location.reload()` |
| Navigasi Sidebar | Akordeon React state tanpa lib (pengganti MetisMenuJS, backend-go.md §7) — item menu & submenu **diambil dari tabel `saas_menu` (database)** |
| Drag & Drop | **SortableJS** (`sortablejs`) — sortir urutan menu/submenu di laman Manajemen Menu |
| Grafik & Widget | **Recharts** + widget statistik ringan beranimasi **animate.css** (fadeInUp berjenjang) di dashboard toko & admin |
| QR Code | **qrcode** (`qrcode` + @types/qrcode) — komponen reusable `<QrCode/>`; dipasang pada **cetak Laporan Penjualan & Pembelian** sebagai tanda verifikasi berisi kode laporan/rentang tanggal |
| Penyimpanan File | Folder **`upload_data/`** di root project (**di luar `public/`**, tidak bisa diakses langsung URL). File dilayani via API `GET /api/file/**` (validasi path anti-traversal + header CORS). Dikelompokkan per kategori: `upload_data/barang/`, `upload_data/bukti-bayar/`, dst. DB hanya menyimpan path relatif |
| Keamanan | **JWT** (`jsonwebtoken`) sign/verify token sesi & API + hash password **bcryptjs** |
| ORM | **Drizzle ORM** (`drizzle-orm` + driver `mysql2`, migrasi via `drizzle-kit`) — type-safe, ringan, SQL-like |
| Auth | Sesi **JWT** (`jsonwebtoken`; `jose` opsional untuk Edge Middleware) + hash **bcryptjs**; util chain MD5→SHA1→SHA256→SHA512→SHA1 untuk data lama |
| Grafik Laporan | Recharts |
| Design System | **Skill ui-ux-pro-max** — hasil generate tersimpan di `design-system/stronex/` (MASTER.md + overrides per halaman); wajib dibaca sebelum membangun halaman |
| Tema | **Toggle Terang/Gelap di semua area** (landing, dashboard toko, dashboard admin) via `next-themes` + Tailwind `dark:` class strategy; preferensi di localStorage + fallback `prefers-color-scheme`; tanpa FOUC |
| PDF/Print | Browser print (window.print + CSS print) — histori print tetap dicatat ke DB |

### Environment
- **MariaDB 10.11.18**: `F:\laragon\bin\mysql\mariadb-10.11.18-winx64` *(catatan: instalasi Laragon aktual ditemukan di partisi **F**, bukan D)*
- Host `127.0.0.1`, port `3306`, user `root`, password kosong (default Laragon)
- Database: **`mediasoft_pos_online`** charset `utf8mb4_unicode_ci`

### UI Design System per Area (hasil skill ui-ux-pro-max)

| Area | Style | Warna Utama | Font (Heading/Body) |
|---|---|---|---|
| Landing & marketing | Glassmorphism | Indigo `#6366F1` + CTA emerald `#059669` | Poppins / Open Sans |
| Dashboard Toko (POS) | Data-Dense Dashboard (KPI cards, grid rapat, status colors) | Blue `#1E40AF` + highlight amber `#D97706` | Fira Sans / Fira Code |
| Dashboard Admin Platform | Data-dense + dark mode penuh | Blue `#1E40AF`; dark bg `#0B1220`, surface `#111C33` | Fira Sans / Fira Code |

**Aturan tema (wajib):**
- Toggle terang/gelap tersedia di ketiga layout; state via semantic tokens (`--color-*`) yang dipetakan per tema — dilarang hardcode hex per komponen.
- Kontras WCAG AA di KEDUA tema (teks utama ≥4.5:1, sekunder ≥3:1); border/divider terlihat di kedua tema.
- Cek `design-system/pages/[page].md` dulu saat membangun halaman; jika belum ada, pakai MASTER.md.
- Anti-pattern dari skill: jangan dark-by-default, hindari animasi berlebihan, hormati `prefers-reduced-motion`.

---

## 5. Desain Database MariaDB

### 5.1 Tabel Baru Layer SaaS

```sql
-- Paket langganan (dikelola platform)
saas_paket (
  id INT PK AI, kode_paket VARCHAR(30) UNIQUE,          -- BASIC / PRO / BUSINESS
  nama_paket VARCHAR(100), harga_bulanan DECIMAL(12,2),
  max_user INT, max_barang INT,
  fitur JSON,        -- daftar fitur untuk halaman pricing
  is_active BOOL, urutan INT
)

-- Tenant = Toko
saas_toko (
  id BIGINT PK AI, slug VARCHAR(80) UNIQUE,             -- unik, url-safe
  nama_toko VARCHAR(150), email_owner VARCHAR(120) UNIQUE,
  telepon VARCHAR(20), alamat TEXT,
  status ENUM('TRIAL','AKTIF','SUSPENDED'),
  trial_sampai DATETIME NULL, dibuat_pada DATETIME
)

-- Langganan aktif per toko
saas_langganan (
  id BIGINT PK AI, id_toko FK→saas_toko, id_paket FK→saas_paket,
  tgl_mulai DATE, tgl_berakhir DATE,
  status ENUM('TRIAL','AKTIF','JATUH_TEMPO','EXPIRED','DIBATALKAN'),
  UNIQUE(id_toko, tgl_mulai)
)

-- Invoice bulanan
saas_invoice (
  id BIGINT PK AI, nomor_invoice VARCHAR(40) UNIQUE,     -- INV-202608-0001
  id_toko FK→saas_toko, id_langganan FK→saas_langganan,
  periode CHAR(7),                                       -- '2026-08'
  jumlah DECIMAL(12,2), total DECIMAL(12,2),
  status ENUM('UNPAID','PAID','OVERDUE','DIBATALKAN'),
  jatuh_tempo DATE, metode_pembayaran VARCHAR(50),
  bukti_bayaran VARCHAR(255) NULL,                       -- upload transfer
  diverifikasi_oleh BIGINT NULL, verified_at DATETIME NULL,
  catatan TEXT, dibuat_pada DATETIME
)

-- Rekening pembayaran (dikelola platform)
saas_rekening (
  id INT PK AI, nama_bank VARCHAR(50), no_rekening VARCHAR(40),
  atas_nama VARCHAR(100), is_active BOOL
)

-- Audit log platform
saas_log_aktivitas (
  id BIGINT PK AI, id_toko NULL, actor VARCHAR(120),
  aksi VARCHAR(255), detail JSON, created_at DATETIME
)

-- Struktur menu & submenu sidebar (datanya dari database)
saas_menu (
  id INT PK AI, kode VARCHAR(50) UNIQUE,          -- nav_penjualan, dst
  label VARCHAR(100), ikon VARCHAR(60),           -- class FontAwesome
  url VARCHAR(120) NULL,                          -- NULL = induk submenu
  parent_id INT NULL FK->saas_menu,
  urutan INT, aktif BOOL
)
```

**Ketentuan Manajemen Menu & Hak Akses (permintaan owner):**
- Menu & submenu sidebar **berasal dari database** (`saas_menu`), dirender MetisMenuJS.
- Laman **Manajemen Menu** hanya boleh: **Ubah** (label/ikon/url/induk) dan **sortir Drag & Drop** — TIDAK ada tambah/hapus menu dari UI.
- Hak akses per grup × menu/submenu memakai **4 ceklis izin**: **Tampil (Select)**, **Simpan (Insert)**, **Ubah (Update)**, **Hapus (Delete)** — menggantikan kolom `status` tunggal.

### 5.2 Tabel POS (Migrasi dari SQLite — kolom sama + `id_toko`)

Semua tabel lama dipertahankan namanya, ditambah **`id_toko BIGINT NOT NULL`** (FK→`saas_toko`) dan index `(id_toko, ...)`:

| Migrasi | Perubahan |
|---|---|
| `mediasoft_pengguna` | + `id BIGINT PK AI`, `id_toko`, `email UNIQUE (global)`, `grup FK`, password bcrypt (chain legacy hanya untuk import); `nama_pengguna` UNIQUE per toko |
| `mediasoft_grup_pengguna` | + `id_toko` (grup per toko; seed OP/KASIR/admin/Developer) |
| `mediasoft_grup_pengguna_hak_akses` | + `id_toko`; kolom `status` tunggal diganti **4 izin**: `tampil` (Select), `simpan` (Insert), `ubah` (Update), `hapus` (Delete) |
| `mediasoft_identitas` | 1 baris per toko (`UNIQUE(id_toko)`) |
| `mediasoft_barang` | + `id_toko`; `kd_barang` unik per toko |
| `mediasoft_satuan`, `mediasoft_kategori_barang` | + `id_toko` |
| `mediasoft_harga`, `mediasoft_harga_temp`, `mediasoft_histori_harga` | + `id_toko` |
| `mediasoft_penjualan(+detail)` | + `id_toko`; `kd_tansaksi_jual` unik per toko |
| `mediasoft_pembelian(+detail)` | + `id_toko`; `kd_tansaksi_beli` unik per toko |
| `mediasoft_supplier` | + `id_toko`; kd auto: `SUP-{slug}-{seq}` |
| `mediasoft_penyetokkan(+detail)` | + `id_toko` |
| `mediasoft_historiprint_*` (3 tabel) | + `id_toko` |

### 5.3 Aturan Integritas & Performa
- FK `ON DELETE RESTRICT` untuk master; `CASCADE` untuk header→detail transaksi.
- Index tenant-first: `idx_{tabel}_toko (id_toko)` + index tanggal `(id_toko, tgl_wkt_transaksi)` untuk laporan.
- Semua DATETIME disimpan UTC, ditampilkan WIB via moment-timezone.

---

## 6. Sistem Berbayar (Billing Flow)

1. **Daftar toko baru** → status `TRIAL` 14 hari (konfigurasi `.env`), paket PRO otomatis.
2. **Trial habis / upgrade paket** → toko memilih paket di `/billing` → invoice `UNPAID` periode berikutnya terbit.
3. **Invoice bulanan** → endpoint cron `/api/cron/invoice-bulanan` (atau tombol generate di panel platform): buat invoice tiap toko AKTIF utk periode berikutnya; lewat jatuh tempo → `OVERDUE`.
4. **Pembayaran** → owner upload bukti transfer + pilih rekening (`saas_rekening`) → status `MENUNGGU VERIFIKASI`.
5. **Verifikasi** → PLATFORM_SUPERADMIN ACC di panel platform → langganan diperpanjang `tgl_berakhir + 30 hari`, invoice `PAID`.
6. **Penegakan akses**:
   - `EXPIRED/OVERDUE > 7 hari` → toko masuk mode **read-only** (lihat data saja, transaksi dikunci) + banner SweetAlert2.
   - `SUSPENDED` → redirect penuh ke `/billing`.
7. Harga paket seed (rupiah, bisa diedit dari panel):

| Paket | Harga/Bulan | Batas User | Batas Barang |
|---|---|---|---|
| BASIC | Rp 49.000 | 3 | 500 |
| PRO | Rp 99.000 | 10 | 5.000 |
| BUSINESS | Rp 199.000 | ∞ (25) | ∞ (25.000) |

---

## 7. Struktur Project

> Struktur aktual: **root dipisah `website/` (Next.js) + `backend_go/` + `android/` sejak 1 November 2026** (lihat `README.md` root & `backend-go.md` §3). Blok di bawah adalah rancangan awal (jalur lama echo sesuai root lama).

```
MediaSof_POS_SaaS/
├── plan.md · progress.md · README.md
├── package.json · tsconfig.json · next.config.mjs
├── tailwind.config.ts · postcss.config.mjs · .env.local
├── drizzle/
│   ├── schema.ts                  # semua tabel §5 (drizzle-orm/mysql-core)
│   ├── relations.ts               # relasi antar tabel
│   ├── migrate.ts                 # runner migrasi (drizzle-kit)
│   └── seed.ts                    # paket, rekening, grup+hak akses default, superadmin
├── upload_data/                   # file upload DI LUAR public (aman, dilayani /api/file)
│   ├── barang/                    # foto barang
│   └── bukti-bayar/               # bukti transfer invoice
└── src/
    ├── middleware.ts              # proteksi /pos,/platform,/billing + status langganan
    ├── app/
    │   ├── layout.tsx · globals.css · page.tsx (landing)
    │   ├── not-found.tsx                # custom 404 glassmorphism (dikerjakan lebih awal dari Fase 7)
    │   ├── error.tsx                    # error boundary global
    │   ├── page.tsx                     # (marketing) landing
    │   ├── pricing/page.tsx
    │   ├── (auth)/login · register/page.tsx
    │   ├── (pos)/pos/
    │   │   ├── layout.tsx               # sidebar glass + guard hak akses menu
    │   │   ├── dashboard/page.tsx
    │   │   ├── barang/ · kategori/ · satuan/ · supplier/
    │   │   ├── penjualan/ · pembelian/  # + kasir (POS terminal)
    │   │   ├── setting-harga/page.tsx   # draft → terapkan (alur lama)
    │   │   ├── laporan/penjualan/ · laporan/pembelian/
    │   │   ├── pengguna/ · hak-akses/ · identitas/
    │   │   ├── profile/page.tsx
    │   │   └── billing/page.tsx         # invoice, upload bukti, riwayat
    │   ├── (platform)/platform/
    │   │   ├── layout.tsx               # guard PLATFORM_SUPERADMIN
    │   │   ├── dashboard/ · toko/ · paket/ · invoice/ · rekening/
    │   └── api/
    │       ├── auth/(login|register|logout|me)
    │       ├── barang/ · satuan/ · kategori/ · supplier/ · identitas/
    │       ├── penjualan/ · pembelian/ · setting-harga/
    │       ├── laporan/(penjualan|pembelian)
    │       ├── pengguna/ · hak-akses/ · profile/
    │       ├── billing/(invoice|upload-bukti)
    │       ├── platform/(toko|paket|invoice|verifikasi|rekening)
    │       └── cron/(invoice-bulanan|cek-kedaluwarsa)
    ├── components/
    │   ├── ui/                          # REUSABLE
    │   │   ├── GlassModal.tsx           # modal glass + animate.css
    │   │   ├── GlassCard.tsx · GlassButton.tsx
    │   │   ├── skeleton/                # Skeleton.tsx, SkeletonTable, SkeletonCard, SkeletonStat
    │   │   ├── FlatpickrCalendar.tsx    # date/datetime/range, locale id, WIB
    │   │   ├── DataTable.tsx            # TanStack Table reusable (desktop): sort/filter/pagination; kosong → EmptyState
    │   │   ├── EmptyState.tsx · ConfirmDialog(swal) · Toast(swal)
    │   │   └── form/                    # TextInput, SelectInput (RHF+zod), ImageUpload (CompressorJS + dropdown ukuran)
    │   ├── pos/Sidebar.tsx              # sidebar MetisMenuJS — akordeon (satu dibuka, lain kuncup)
    │   ├── pos/                         # BarangTable, KeranjangPOS, StrukPrint, GrafikLaporan...
    │   └── platform/                    # TokoTable, InvoiceTable, VerifikasiBayar...
    ├── lib/
    │   ├── db.ts                        # Drizzle client singleton (mysql2 pool)
    │   ├── auth.ts                      # JWT jsonwebtoken, hash bcryptjs, chainLegacyHash()
    │   ├── tenant.ts                    # scopedDb(tokoId), requireTenant(), cekLangganan()
    │   ├── validators/                  # skema zod per modul (shared)
    │   ├── format.ts                    # rupiah, tanggal WIB (moment-timezone)
    │   ├── kode-generator.ts            # BRG-/JUAL-/BELI-/SUP-/PRN- per toko
    │   └── constants/menu.ts            # 20 menu_code hak akses
    └── hooks/                           # useHakAkses, useLangganan, useDataTable
```

---

## 8. SEO Optimal (Target Skor Lighthouse 100)

Halaman publik (landing, pricing, login, register) dioptimalkan penuh; halaman privat tetap mengikuti best practice teknis.

### 8.1 Metadata & Head (Next.js Metadata API)
- Metadata global + per-halaman: title template `%s · Stronex`, description unik & persuasif, canonical URL.
- Open Graph + Twitter Card lengkap, termasuk `opengraph-image` dinamis.
- `lang="id"`, viewport, theme-color, set favicon/apple-icon lengkap.
- `manifest.webmanifest` (PWA-ready).

### 8.2 Data Terstruktur (JSON-LD)
- `Organization` + `WebSite` (+ SearchAction).
- `Product`/`Offer` untuk paket harga di `/pricing`.
- `FAQPage` dan `BreadcrumbList`.

### 8.3 Crawl & Indexing
- `app/sitemap.ts` otomatis dari route publik.
- `app/robots.ts`: izinkan halaman publik, blokir `/pos`, `/platform`, `/billing`, `/api`.
- Custom `not-found.tsx` & `error.tsx` dengan HTTP status benar. *(404 custom glassmorphism dikerjakan lebih awal di Fase 2 — lihat progress.md 2.11)*

### 8.4 Konten & Semantik
- HTML semantik (`header/nav/main/footer/article`), **h1 tunggal per halaman**, hierarki heading benar.
- Internal linking: landing → pricing → register; footer informatif.
- Semua gambar via `next/image` + alt deskriptif + dimensi fixed (anti-CLS).

### 8.5 Performa (Core Web Vitals)
- Halaman marketing statis (SSG); dynamic import untuk library berat (flatpickr, recharts, sweetalert2).
- `next/font` self-host (hindari layout shift), preload aset kritis.
- Target: LCP < 2,5s · CLS < 0,1 · INP < 200ms · bundle JS landing seminimal mungkin.
- Skeleton loading reusable dipakai di semua fetch agar CLS nol.

### 8.6 Aksesibilitas (pendukung skor 100)
- Kontras warna tema glass memenuhi WCAG AA; semua ikon FontAwesome diberi `aria-label`.
- Navigasi keyboard penuh, focus visible, label form terkait input.

### 8.7 Audit Berkala
- **Lighthouse 100** pada 4 kategori (Performance, SEO, Best Practices, Accessibility) — desktop & mobile — tiap rilis halaman publik.

---

## 9. Roadmap Implementasi

### Fase 0 — Dokumentasi & Setup ✅ *sebagian selesai*
- [ ] plan.md & progress.md *(file ini)*
- [x] Generate design system via skill ui-ux-pro-max → `design-system/stronex/` (MASTER + dashboard-toko + dashboard-admin, dual-theme)
- [ ] Scaffold Next.js TS + Tailwind, install semua library (§4)
- [ ] Konfigurasi database MariaDB Laragon + `.env.local`
- [ ] Drizzle schema lengkap (`drizzle/schema.ts` + relations) (§5) + `drizzle-kit push/migrate` + seed

### Fase 1 — Auth & Multi-Tenant Core
- [ ] Register toko (auto trial) + login/logout + session JWT
- [ ] Komponen `ThemeToggle` reusable (next-themes) + pasang di layout landing, POS & platform
- [ ] `lib/tenant.ts`: scoping query + pengecekan langganan di middleware
- [ ] Tabel `saas_menu`: menu & submenu dinamis dari database (seed 20+ kode, induk "Laporan" & "Pengaturan")
- [ ] Sidebar MetisMenuJS akordeon membaca `saas_menu` + izin `tampil` per grup
- [ ] Laman **Manajemen Menu** (`/pos/menu`): hanya Ubah (label/ikon/url/induk) + sortir Drag&Drop SortableJS — tanpa tambah/hapus
- [ ] Matriks hak akses `/pos/hak-akses`: ceklis **Tampil/Simpan/Ubah/Hapus** per grup × menu/submenu
- [ ] Dashboard toko: grafik penjualan 12 bulan (Recharts) + widget statistik animasi animate.css
- [ ] Dashboard platform: grafik pendapatan/toko baru + widget statistik animasi animate.css
- [ ] Manajemen pengguna + grup + hak akses 20 menu (CRUD, pola lama)
- [ ] Layout POS: sidebar dinamis sesuai hak akses (MetisMenuJS akordeon), identitas toko

### Fase 2 — Master Data
- [ ] CRUD Barang (+upload foto), Kategori, Satuan, Supplier
- [ ] DataTable reusable (TanStack Table — desktop, empty-state "Data belum ada") + skeleton loading + SweetAlert2 konfirmasi hapus
- [ ] ImageUpload reusable (CompressorJS: dropdown ukuran asli vs hasil kompres, skip kompres jika minus)
- [ ] Identitas Toko

### Fase 3 — Transaksi
- [ ] Kasir Penjualan: keranjang, diskon item, kembalian, jenis bayar, cetak struk
- [ ] Pembelian: pilih supplier → stok naik otomatis → update harga modal → notifikasi review harga
- [ ] Hapus transaksi (hak akses `nav_hapus_*`) dengan rollback stok
- [ ] Penyetokan + detail

### Fase 4 — Setting Harga (alur draft → terapkan)
- [ ] Edit harga jual/potongan → simpan draft `harga_temp`
- [ ] Terapkan → upsert `harga` + tulis `histori_harga`
- [ ] Sinkron harga modal dari pembelian

### Fase 5 — Laporan
- [ ] Laporan Penjualan: ringkasan + grafik Recharts + **QR Code verifikasi** pada cetakan
- [ ] Laporan Pembelian: ringkasan + grafik + **QR Code verifikasi** pada cetakan
- [ ] Export/print PDF + histori print pemasukan/pengeluaran
- [ ] Ganti shift print histori

### Fase 6 — Billing SaaS
- [ ] Halaman pricing publik + pemilihan paket
- [ ] Generate invoice (cron + manual), upload bukti bayar
- [ ] Panel platform: kelola toko (suspend/aktif), paket, invoice, verifikasi pembayaran, rekening
- [ ] Enforcement expired/suspended + log aktivitas

### Fase 7 — SEO Optimal & Performa (Lighthouse 100)
- [ ] Metadata API lengkap + Open Graph/Twitter Card + favicon set + manifest
- [ ] JSON-LD: Organization, WebSite, Offer pricing, FAQPage, BreadcrumbList
- [ ] `sitemap.ts` + `robots.ts` + custom `not-found`/`error` page
- [ ] SSG halaman marketing + dynamic import library berat + `next/font`
- [ ] Audit Lighthouse 100×4 kategori (desktop+mobile) + perbaikan iteratif

### Fase 8 — Polish & Rilis
- [ ] Audit UX: skeleton semua fetch, animasi animate.css konsisten, responsif
- [ ] Util import data dari `sistem_pos.db` lama (opsional, script sekali pakai)
- [ ] Uji E2E alur: daftar→trial→transaksi→invoice→verifikasi
- [ ] Build production & deploy

### Fase 9 — Hardening (Oktober 2026)
- [x] Gestur drawer mobile ala Android (`useDrawerGeser`) di sidebar POS & platform: tarik tepi kiri buka, tarik drawer/overlay ke kiri tutup, posisi ikut jari, ambang kecepatan saat dilepas, gerak vertikal tidak ganggu scroll, klik sisa drag diblokir | `website/src/hooks/useDrawerGeser.ts`
- [x] `DataTable` tampil sebagai list kartu di bawah `lg` (kolom `#` disembunyikan, kolom header kosong jadi media utama, kolom aksi jadi footer tombol); desktop `lg+` tetap tabel | `website/src/components/ui/DataTable.tsx`
- [x] Tabel custom di beberapa manager (pengguna toko, billing, penyetokkan, laporan transaksi, hak akses dua tabel, item pembelian, transaksi terbaru dashboard) pakai listview mobile masing-masing; tabel desktop dibungkus `hidden lg:block`
- [x] Verifikasi: `tsc --noEmit` dan `bun run build` lulus; uji mode sentuh mobile (edge-swipe buka, drag overlay/drawer tutup, geser vertikal, ketuk overlay, tap menu) dan desktop (tabel + sidebar statis) tanpa error konsol dan overflow horizontal

### Fase 9 — Hardening (Oktober 2026)
- [x] Konfigurasi penting pindah ke ENV: `.env.development` / `.env.production` / `.env.example` (credential tidak ikut Git)
- [x] Validasi ENV terpusat `src/config/env.ts` (Zod, fail-fast) — dipakai db, auth, middleware, upload, route
- [x] TanStack Query untuk seluruh CRUD: `useApiList`/`useMutation` + `invalidateQueries` (helper `src/lib/queries.ts`)
- [x] Branding MediaSoft dibersihkan; design system pindah ke `design-system/stronex/`
- [x] Dokumentasi (README, plan, progress, design-system) disesuaikan source aktual

---

## 10. Risiko & Mitigasi

| Risiko | Mitigasi |
|---|---|
| Query lupa filter `id_toko` (bocor antar toko) | Satu pintu `scopedDb()` + code review + test lintas tenant |
| Password lama format chain MD5→…→SHA1 | Util `chainLegacyHash()`; login cek bcrypt dulu lalu legacy (migrasi diam-diam ke bcrypt) |
| Langganan kedaluwarsa tak tertangani | Cek di middleware tiap request + cron harian + banner billing |
| MariaDB lokal mati/restart | Instruksi start via Laragon; healthcheck endpoint `/api/health` |
| Upload besar (foto barang/bukti) | Batas ukuran + validasi MIME di API route |

---

## 11. Definisi Selesai (DoD) per Modul
1. Validasi zod di client (RHF) **dan** server (API route).
2. Semua list punya skeleton loading; aksi destruktif pakai SweetAlert2 confirm.
3. Timestamp disimpan UTC, render WIB (moment-timezone).
4. Ikon FontAwesome, komponen glass + animate.css dipakai konsisten.
5. Semua query POS ter-scope `id_toko`; hak akses menu dicek server-side.
6. Query ditulis via Drizzle ORM type-safe; skema & migrasi terkelola `drizzle-kit`.
7. Upload gambar selalu via `<ImageUpload/>` (CompressorJS + dropdown ukuran, guard minus); tabel layar desktop selalu via `<DataTable/>` (TanStack Table) dengan EmptyState saat data kosong.
8. Toggle terang/gelap tersedia di landing, dashboard toko & dashboard admin; kontras WCAG AA tervalidasi di kedua tema.
9. Sidebar seluruh dashboard memakai **MetisMenuJS** dengan perilaku akordeon — satu grup dikembangkan, grup lain otomatis kuncup.
10. Halaman publik lolos Lighthouse **100** di 4 kategori (Performance, SEO, Best Practices, Accessibility).
11. **Anti-spaghetti**: satu file satu tanggung jawab (target ≤ ±250 baris); komponen CRUD dipecah menjadi kolom tabel / modal form / orkestrator; logika bisnis API dipindah ke `lib/services/`.
12. **File upload aman**: disimpan di `upload_data/<kategori>/` (root, di luar `public`); DB hanya menyimpan path relatif; dilayani via `GET /api/file/**` dengan validasi anti path-traversal + header CORS.

---

## 12. Konvensi Kode (Anti-Spaghetti)

| Aturan | Praktik |
|---|---|
| Ukuran file | Target **≤ ±250 baris** per file. Jika lebih, pecah per tanggung jawab. |
| Pemecahan komponen CRUD | Pola 3 file: `{Modul}Columns.tsx` (kolom TanStack), `{Modul}FormModal.tsx` (modal + RHF + zod), `{Modul}Manager.tsx` (orkestrasi state/fetch/hapus). |
| Tipe bersama | Tipe lintas-file modul disimpan di `src/lib/types/{modul}.ts` — hindari duplikasi & import melingkar. |
| API route | Route hanya: validasi zod + guard izin + panggil query; logika >±60 baris pindah ke `src/lib/services/{modul}.ts`. |
| Duplikasi UI | Dipakai ≥2 tempat → jadikan reusable di `components/ui/`. |
| Penamaan | Komponen PascalCase, hook `use*`, util camelCase, konstanta UPPER_SNAKE. |
