# Outlixa POS SaaS

Sistem POS website SaaS multi-toko (migrasi dari MediaSoft POS standalone).

| Folder | Isi |
|---|---|
| `website/` | Frontend Next.js (App Router) Ã¢â‚¬â€ tanpa akses DB, semua data via backend Go. `bun run dev` dari folder ini. |
| `backend_go/` | Backend Go (Gin + GORM, JWT cookie reset 00.00 WIB). `go run ./cmd/server`. |
| `android/` | Versi Android Ã¢â‚¬â€ dikerjakan anggota tim lain. |
| `db/` | Dump skema SQL MariaDB (`outlixa_pos_online.sql`). |
| `design-system/` | Design system glassmorphism (MASTER.md + per halaman). |

Dokumen rencana utama: `plan.md`, `progress.md`, `backend-go.md`, `android.md`.

## Menjalankan cepat (dev)

```powershell
# Semua lewat satu menu (Next.js + Go): mulai/mati/status + info RAM
.\run-system.bat            # atau: powershell -NoProfile -ExecutionPolicy Bypass -File .\run-system.ps1

# MySQL XAMPP ikut dinyalakan otomatis oleh run-system bila :3306 belum listen
# (tidak perlu buka XAMPP Control Panel lagi).

# Atau manual (port dari variabel PORT di env file masing-masing):
cd website && bun install && bun run dev    # PORT .env.development Ã¢â€ â€™ default 3000
cd backend_go && go run ./cmd/server        # PORT .env Ã¢â€ â€™ default 8080 (run-system mengekspor env)
```

Detail ENV: `website/.env.example` dan `backend_go/.env.example` (semua variabel terpakai;
port layanan diatur lewat `PORT`).

> **Cara buka web manual untuk pemula:** lihat [CARA-PAKAI.md](./CARA-PAKAI.md) —
> langkah dobel-klik `run-system.bat`, alamat login, dan daftar masalah umum.

---

## Ã°Å¸â€œÂ Struktur Folder (detail)

```
Outlixa_POS_SaaS/
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ README.md Ã‚Â· plan.md Ã‚Â· progress.md Ã‚Â· backend-go.md Ã‚Â· android.md
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ run-system.ps1 / .bat           menu start/stop/status Next.js + Go, log & RAM di .run/
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ .run/                           log web.log + go.log, berkas pid
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ .env.example                    (tidak dipakai Ã¢â‚¬â€ env tiap folder)
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ website/                        # --- FRONTEND (Next.js, TANPA akses DB) ---
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ package.json Ã‚Â· bun.lock
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ next.config.mjs             rewrites /api/* Ã¢â€ â€™ BACKEND_URL (proxy ke Go)
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ .env.development/.production  PORT, BACKEND_URL, NEXT_PUBLIC_* (tanpa DB)
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ drizzle.config.ts           alat DB lokal (push/studio) Ã¢â‚¬â€ dari backend_go/.env
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ src/
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ proxy.ts                 guard cookie hadir (verifikasi via backend)
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ config/env.ts           validasi ENV terpusat (Zod)
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ drizzle/                schema.ts (29 tabel), relations.ts, db.ts (alat),
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€š                           seed.ts
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ lib/
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ backend.ts          jembatan server Ã¢â€ â€™ backend Go (sesi, guard,
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€š                       apiGet) Ã¢â‚¬â€ URL dari env BACKEND_URL
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ queries.ts          helper TanStack Query (client)
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ format.ts           rupiah & tanggal WIB
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ validators/         skema zod (auth, master data)
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ components/
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ ui/                 GlassCard/Modal/Button, DataTable (server-side: kolom #, search, paginasi Ã¢â‚¬â€ atau mode client warisan), Flatpickr, QrCodeÃ¢â‚¬Â¦
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ pos/                Sidebar (items dari /api/menu/sidebar), KasirPOS,
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€š                       keranjang, struk, penggunaÃ¢â‚¬Â¦
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ platform/           TokoManager, PaketManager, InvoiceManagerÃ¢â‚¬Â¦
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ app/
Ã¢â€â€š   Ã¢â€â€š       Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ page.tsx Ã‚Â· pricing/ (paket via /api/paket) Ã‚Â· sitemap Ã‚Â· robots
Ã¢â€â€š   Ã¢â€â€š       Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ (auth)/login Ã‚Â· register
Ã¢â€â€š   Ã¢â€â€š       Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ (pos)/pos/          dashboard (via /api/dashboard/pos), barang, Ã¢â‚¬Â¦
Ã¢â€â€š   Ã¢â€â€š       Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ (platform)/platform/  dashboard (via /api/dashboard/platform),
Ã¢â€â€š   Ã¢â€â€š       Ã¢â€â€š                         toko, paket, invoice, rekening, log
Ã¢â€â€š   Ã¢â€â€š       Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ api/                (tidak ada Ã¢â‚¬â€ semua API milik backend Go,
Ã¢â€â€š   Ã¢â€â€š                                frontend hanya proxy same-origin)
Ã¢â€â€š   Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ upload_data/?               file upload dilayani backend Go
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ backend_go/                     # --- BACKEND GO (satu-satunya API) ---
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ cmd/
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ server/main.go          router 70 endpoint, DSN, /healthz, graceful shutdown
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ cleanup/main.go         hapus sisa data toko uji (go run ./cmd/cleanup <email>)
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ query/main.go           SQL CLI debug (go run ./cmd/query "<sql>")
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ internal/
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ auth/                   JWT HS256 sign/verify, cookie ms_session,
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€š                           exp = 00.00 WIB berikut, bcrypt + chain legacy
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ handler/
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ auth.go             login/register/logout/me
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ guard.go            guardBaca/guardAksi/guardLangganan/cekIzin (port
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€š                       lib/api-guard.ts) + info langganan
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ kode.go             kode urut per toko (JUAL-/BELI-/SUP-Ã¢â‚¬Â¦)
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ upload.go           simpan file aman (anti path traversal)
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ masters.go          satuan/kategori/supplier/identitas
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ barang.go           barang CRUD + foto multipart + list join
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ kasir.go (barang)   grid barang kasir
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ transaksi.go        penjualan/pembelian/penyetokkan
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ settingharga.go     draftÃ¢â€ â€™terapkan + histori harga
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ pengguna.go         pengguna/grup/hak-akses/menu
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ laporan.go          laporan [jenis] + histori-print
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ file.go             serve upload_data
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ platform.go         toko/paket/invoice/rekening/log platform
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ billing.go          billing toko + cron kedaluwarsa
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ constants.go        daftar menuCode (20 kode)
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ repository/             models.go Ã¢â‚¬â€ model GORM semua tabel (kolom eksplisit)
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ services/               billing.ts port
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ timeutil/               DT (DATETIME Ã¢â€ â€™ ISO millis), DATE (YYYY-MM-DD),
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€š                           helper kalender WIB (pseudo-shift UTC+7)
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ config/                 env Ã¢â€ â€™ DSN Go, port, cookie secure, CRON secret
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ .env                        DATABASE_URL/JWT_SECRET/CRON_SECRET (dev)
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ .env.example Ã‚Â· README.md Ã‚Â· go.mod
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ outlixa-server.exe          binary build (go build -o outlixa-server.exe ./cmd/server)
Ã¢â€â€š   Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ smoke_pos.ps1               smoke end-to-end 41 cek (param -Base untuk :3000/:8080)
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ android/                        area anggota lain (README pointer)
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ db/outlixa_pos_online.sql       dump skema + seed MariaDB
Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ design-system/                  MASTER.md + penghalaman
```

## Diagram alur (cut-over penuh selesai)

```
Browser Ã¢â€â‚¬Ã¢â€â‚¬http localhost:3000Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€“Â¶ Next.js (frontend murni)
                                    Ã¢â€â€š  next.config.mjs rewrites /api/*
                                    Ã¢â€“Â¼ env BACKEND_URL = http://127.0.0.1:8080
                                 Backend Go :8080 (Gin + GORM) Ã¢â‚¬â€ satu-satunya API
                                    Ã¢â€â€š
                                    Ã¢â€“Â¼
                         MariaDB outlixa_pos_online (hanya backend)

Server component Next (layout/dashboard) fetch data backend langsung via
lib/backend.ts memakai env BACKEND_URL Ã¢â‚¬â€ URL TIDAK di-hardcode di kode.
Cookie sama (ms_session) diteruskan ke backend Ã¢â‚¬â€ sama persis, tanpa CORS.
```

---

## Ã°Å¸â€”â€žÃ¯Â¸Â Database Ã¢â‚¬â€ `outlixa_pos_online` (MariaDB, 29 tabel)

Skema sumber kebenaran: `website/src/drizzle/schema.ts`; dump: `db/outlixa_pos_online.sql`.
Semua tabel POS & platform membawa kolom **`id_toko`** (isolasi tenant). Timestamp disimpan sebagai string UTC `YYYY-MM-DD HH:MM:SS` (sesuai konvensi Node); tampilan WIB dihitung+7 jam.

### SaaS (8 tabel)

**saas_paket** Ã¢â‚¬â€ paket langganan
| Kolom | Tipe | Ket |
|---|---|---|
| id | int PK AI | |
| kode_paket | varchar(30) | `BASIC` / `PRO` / `BUSINESS` |
| nama_paket | varchar(100) | |
| harga_bulanan | decimal(12,2) | BASIC 49000 / PRO 99000 / BUSINESS 199000 |
| max_user / max_barang | int | batas kuota |
| fitur | longtext JSON | daftar fitur |
| is_active Ã‚Â· urutan | tinyint / int | |

**saas_toko** Ã¢â‚¬â€ tenant
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| slug | varchar(80) | unik, `toko-<slug>` |
| nama_toko | varchar(150) | |
| email_owner | varchar(120) | |
| telepon Ã‚Â· alamat | varchar(20) / text | |
| status | enum | `TRIAL` / `AKTIF` / `SUSPENDED` |
| trial_sampai | datetime | batas trial 14 hari |
| dibuat_pada | datetime | |

**saas_langganan**
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko Ã‚Â· id_paket | bigint / int | |
| tgl_mulai Ã‚Â· tgl_berakhir | date | mode string `YYYY-MM-DD` |
| status | enum | `TRIAL` / `AKTIF` / `JATUH_TEMPO` / `EXPIRED` / `DIBATALKAN` |

**saas_invoice**
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| nomor_invoice | varchar(40) | `INV-YYYYMM-0001` |
| id_toko Ã‚Â· id_langganan | bigint | |
| periode | char(7) | `YYYY-MM` |
| jumlah Ã‚Â· total | decimal(12,2) | |
| status | enum | `UNPAID` / `MENUNGGU_VERIFIKASI` / `PAID` / `OVERDUE` / `DIBATALKAN` |
| jatuh_tempo | date | |
| metode_pembayaran Ã‚Â· bukti_bayaran | varchar | |
| diverifikasi_oleh Ã‚Â· verified_at | bigint / datetime | admin platform |
| catatan Ã‚Â· dibuat_pada | text / datetime | |

**saas_rekening**
| Kolom | Tipe | Ket |
|---|---|---|
| id | int PK AI | |
| nama_bank Ã‚Â· no_rekening Ã‚Â· atas_nama | varchar | |
| is_active | tinyint | |

**saas_admin_platform** Ã¢â‚¬â€ akun superadmin platform
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| nama Ã‚Â· email | varchar | |
| kata_sandi | varchar(255) | bcrypt |
| status_aktif | tinyint | |
| dibuat_pada | datetime | |

**saas_log_aktivitas** Ã¢â‚¬â€ audit platform
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko | bigint (nullable) | |
| actor | varchar(120) | email pelaku |
| aksi | varchar(255) | `REKENING_TAMBAH`, `INVOICE_GENERATE`, Ã¢â‚¬Â¦ |
| detail | longtext JSON | |
| created_at | datetime | |

**saas_menu** Ã¢â‚¬â€ menu & submenu sidebar dinamis
| Kolom | Tipe | Ket |
|---|---|---|
| id | int PK AI | |
| kode | varchar(50) | `nav_barang`, Ã¢â‚¬Â¦ 20 kode |
| label Ã‚Â· ikon | varchar | |
| url | varchar(120) | |
| parent_id | int | submenu |
| urutan Ã‚Â· aktif | int / tinyint | drag drop sortir |

### POS (21 tabel)

**outlixa_pengguna**
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko | bigint | |
| nama_pengguna | varchar(50) | bukan email |
| email | varchar(120) | login |
| kata_sandi | varchar(255) | bcrypt |
| nama_lengkap Ã‚Â· grup | varchar(50) | grup = nama grup (string) |
| status_user | varchar(11) | `Aktif` / `Nonaktif` |
| tgl_wkt_simpan Ã‚Â· tgl_wkt_edit Ã‚Â· terakhir_login | datetime | |

**outlixa_grup_pengguna**
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko | bigint | |
| nama_grup | varchar(50) | Developer/admin/OP/KASIR atau bebas |

**outlixa_grup_pengguna_hak_akses** Ã¢â‚¬â€ matriks izin grup Ãƒâ€” menu
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko Ã‚Â· id_grup | bigint | |
| menu_code | varchar(50) | kode saas_menu |
| tampil Ã‚Â· simpan Ã‚Â· ubah Ã‚Â· hapus | varchar(5) | `True`/`False` |

**outlixa_pengguna_hak_akses** Ã¢â‚¬â€ hak akses per pengguna individual
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko Ã‚Â· id_pengguna | bigint | |
| kd_hak | varchar(50) | |
| status | varchar(5) | |

**outlixa_identitas** Ã¢â‚¬â€ kop struk/laporan
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko | bigint | |
| namatoko | varchar(255) | |
| alamattoko | text | |
| nomortelptoko Ã‚Â· nomorwaowner | varchar(30) / varchar(14) | |
| alamatemailowner | varchar(100) | |

**outlixa_satuan**
| Kolom | Tipe | Ket |
|---|---|---|
| kd_satuan | int PK | bukan AI auto global Ã¢â‚¬â€ kode per toko |
| id_toko | bigint | |
| nama_satuan | varchar(30) | |

**outlixa_kategori_barang**
| Kolom | Tipe | Ket |
|---|---|---|
| kd_kategori_barang | int PK | baru |
| id_toko | bigint | |
| kategori_barang | varchar(50) | |

**outlixa_barang**
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko | bigint | |
| kd_barang | varchar(25) | `BRG-XXXX` |
| nama_barang | varchar(150) | |
| foto_barang | varchar(255) | key upload_data/barang |
| deskripsi_barang | varchar(255) | |
| stok | int | |
| kd_satuan Ã‚Â· kd_kategori_barang | int | FK ke master |
| jenis_transaksi | varchar(7) | `MENTAH`/`JADI` |
| nama_pengguna | varchar(50) | |
| tgl_wkt_simpan Ã‚Â· tgl_wkt_ubah | datetime | |

**outlixa_harga** Ã¢â‚¬â€ harga aktif per barang
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko Ã‚Â· id_barang | bigint | |
| harga_barang Ã‚Â· harga_modal | decimal(14,2) | |
| potongan | int | % |

**outlixa_harga_temp** Ã¢â‚¬â€ draft harga (belum diterapkan)
| Kolom | Tipe | Ket |
|---|---|---|
| kd_harga_temp | bigint PK AI | |
| id_toko Ã‚Â· id_barang | bigint | |
| harga_barang Ã‚Â· harga_modal | decimal(14,2) | |
| potongan | int | |
| nama_pengguna Ã‚Â· tgl_wkt_simpan | varchar / datetime | |

**outlixa_histori_harga**
| Kolom | Tipe | Ket |
|---|---|---|
| kd_histori_harga | bigint PK AI | |
| id_toko Ã‚Â· id_barang | bigint | |
| tgl_penetappan | datetime | |
| harga_modal Ã‚Â· harga_jual | decimal(14,2) | |
| disc | int | |

**outlixa_supplier**
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko | bigint | |
| kd_suplier | varchar(50) | `SUP-YYMM-XXXX` |
| nama_suplier | varchar(150) | |
| alamat_suplier Ã‚Â· no_telp_hp | varchar / varchar(14) | |
| nama_pengguna Ã‚Â· tgl_wkt_simpan Ã‚Â· tgl_wkt_edit | | |

**outlixa_penjualan** (header)
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko | bigint | |
| kd_tansaksi_jual | varchar(25) | `JUAL-YYMM-00001` |
| tgl_wkt_transaksi | datetime | |
| deskripsi | varchar(255) | |
| username_transaksi | varchar(50) | kasir |
| total_qty | int | |
| sub_total Ã‚Â· yang_dibayar Ã‚Â· kembalian | decimal(14,2) | |
| jenis_pembayaran | varchar(20) | `TUNAI` / dsb 4 metode |

**outlixa_penjualan_detail**
| Kolom | Tipe | Ket |
|---|---|---|
| kd_trans_jual_detail | bigint PK AI | |
| id_toko Ã‚Â· id_penjualan Ã‚Â· id_barang | bigint | |
| kd_tansaksi_jual Ã‚Â· kd_barang | varchar | snapshot |
| harga_modal Ã‚Â· harga_jual | decimal(14,2) | harga saat itu |
| qty | int | |
| disc | int | % item |
| harga_disc Ã‚Â· total_harga_jual | decimal(14,2) | |
| nama_pengguna Ã‚Â· tgl_waktu_input | | |

**outlixa_pembelian** (header)
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko | bigint | |
| kd_tansaksi_beli | varchar(50) | `BELI-YYMM-00001` |
| tgl_wkt_transaksi Ã‚Â· deskripsi | | |
| id_suplier | bigint | |
| username_transaksi | varchar(50) | |
| total_qty | int | |
| sub_total Ã‚Â· yang_dibayar Ã‚Â· kembalian | decimal(14,2) | |

**outlixa_pembelian_detail**
| Kolom | Tipe | Ket |
|---|---|---|
| kd_trans_beli_detail | bigint PK AI | |
| id_toko Ã‚Â· id_pembelian Ã‚Â· id_barang | bigint | |
| kd_tansaksi_beli Ã‚Â· kd_barang | varchar | |
| harga_beli | decimal(14,2) | update harga modal |
| qty Ã‚Â· disc | int | |
| harga_disc Ã‚Â· total_harga_beli | decimal(14,2) | |
| nama_pengguna Ã‚Â· tgl_waktu_input | | |

**outlixa_penyetokkan** (header)
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko | bigint | |
| kd_penyetokkan | varchar(50) | `NYETOK-YYMM-XXXX` |
| tgl_wkt_nyetok | datetime | |
| username_nyetok | varchar(50) | |
| total_inputan_nyetok | int | |

**outlixa_penyetokkan_detail**
| Kolom | Tipe | Ket |
|---|---|---|
| kd_nyetok_detail | bigint PK AI | |
| id_toko Ã‚Â· id_penyetokkan Ã‚Â· id_barang | bigint | |
| kd_penyetokkan Ã‚Â· kd_barang | varchar | |
| qty Ã‚Â· stok_tersisa Ã‚Â· total_stok | int | |
| nama_pengguna Ã‚Â· tgl_wkt_input | | |

**outlixa_historiprint_pemasukan**
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko | bigint | |
| tgl_wkt_print | datetime | |
| username_print | varchar(50) | |
| kd_print_masuk | varchar(25) | `PRN-M-YYMM-XXXX` |
| dari_tanggal Ã‚Â· sampai_tanggal | date | |

**outlixa_historiprint_pengeluaran** Ã¢â‚¬â€ sama + `kd_print_keluar` (`PRN-K-YYMM-XXXX`)

**outlixa_historiprint_gantishift**
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko | bigint | |
| tgl_wkt_print | datetime | |
| username_print | varchar(50) | |
| kd_print_ganti_shift | varchar(25) | `PRN-S-YYMM-XXXX` |

---

## Ã°Å¸â€Å’ API Backend (66 endpoint Ã¢â‚¬â€ Go & Node kontrak identik)

Base URL dev: **`http://localhost:3000/api`** (proxy Next Ã¢â€ â€™ `:8080` Go). Auth via cookie **`ms_session`** (JWT HS256, kedaluwarsa 00.00 WIB berikut, HttpOnly, SameSite=Lax).
Guard umum: baca butuh sesi toko (`guardBaca`), tulis butuh izin grup per menuCode + cek langganan (TRIAL/AKTIF boleh; JATUH_TEMPO 7 hari read-only; terlalu telat LOCKED).
Paginasi server-side (paritas Node & Go): GET list pada barang/supplier/kategori/satuan/pengguna/penjualan/pembelian/setting-harga + platform toko/invoice/rekening/paket/log mendukung `?page=1&limit=10&q=teks` Ã¢â€ â€™ `{ok, data, total}`; **tanpa params Ã¢â€ â€™ list penuh tanpa `total`** (perilaku lama, dropdown aman).

### Auth
| Method | Endpoint | Ket |
|---|---|---|
| POST | `/api/auth/login` | body `{email, password}` Ã¢â€ â€™ cookie + data sesi (akun toko saja) |
| POST | `/api/auth/login-pengelola` | body `{email, password}` Ã¢â€ â€™ cookie + data sesi (akun platform/pengelola saja; endpoint rahasia, dipanggil dari halaman login tersembunyi) |
| POST | `/api/auth/register` | `{namaToko, emailOwner, namaLengkap, password, konfirmasiPassword}` Ã¢â€ â€™ buat toko TRIAL 14 hari + owner Developer + 4 grup default (Developer/admin/OP/KASIR) + 80 baris hak akses + identitas + langganan PRO TRIAL |
| POST | `/api/auth/logout` | hapus cookie |
| GET | `/api/auth/me` | data sesi; TOKO ikut bawa `toko`, `izin` (peta kodeÃ¢â€ â€™4 aksi) & `langganan` (status/namaPaket/tglBakhir/sisaHari/pesan) Ã¢â‚¬â€ dipakai guard halaman frontend |
| GET | `/api/menu/sidebar` | pohon menu sidebar (aktif, disaring izin tampil grup) |
| GET | `/api/dashboard/pos` | agregat toko: jmlBarang/jmlPengguna/jualHariIni/omzetBulan/jual12 |
| GET | `/api/dashboard/platform` | agregat platform: toko per status, tagihan, MRR, pendapatan, tokoBaru |
| GET | `/api/paket` | paket aktif untuk halaman /pricing (publik) |

### Master data
| Method | Endpoint | Ket |
|---|---|---|
| GET/POST/PATCH/DELETE | `/api/satuan` | GET list; POST `{namaSatuan}`; PATCH `{kdSatuan, namaSatuan}`; DELETE `{kdSatuan}` |
| GET/POST/PATCH/DELETE | `/api/kategori` | `{kategoriBarang}` / `{kdKategoriBarang,Ã¢â‚¬Â¦}` |
| GET/POST/PATCH/DELETE | `/api/supplier` | `{namaSuplier, alamatSuplier, noTelpHp}` |
| GET/POST/PATCH/DELETE | `/api/barang` | POST multipart: `namaBarang, deskripsiBarang?, kdSatuan, kdKategoriBarang, stokAwal, foto?` (jpg/png/webp/pdf Ã¢â€°Â¤3MB) |
| GET/PATCH | `/api/identitas` | kop struk toko |
| GET/POST/PATCH/DELETE | `/api/pengguna` | tambah kasir: `{namaPengguna, email, kataSandi, namaLengkap, grup}`; PATCH bisa set `statusUser: Aktif/Nonaktif` |
| GET/POST/DELETE | `/api/grup` | tulis butuh izin `nav_grup` (403 "Tidak punya izin mengelola grup.") |
| GET/PUT | `/api/hak-akses` | GET `?grup=KASIR`; PUT `{nmGrup, menuCode, field, value}` (`tampil/simpan/ubah/hapus`) |
| GET/PATCH | `/api/menu` | menu sidebar dari saas_menu |
| POST | `/api/menu/urutan` | simpan urutan drag-drop |

### Transaksi
| Method | Endpoint | Ket |
|---|---|---|
| GET | `/api/kasir/barang` | grid kasir: nama, harga aktif, potongan, stok |
| POST/GET/DELETE | `/api/penjualan` | POST `{items:[{idBarang, qty, disc}], yangDibayar, jenisPembayaran}` Ã¢â€ â€™ `{kode, subTotal, kembalian}`; stok Ã¢Ë†â€™; DELETE `?id=` rollback stok |
| POST/GET/DELETE | `/api/pembelian` | POST `{idSuplier, items:[{idBarang, qty, hargaBeli, disc}]}` Ã¢â€ â€™ stok +, harga modal ikut; DELETE rollback |
| POST/GET | `/api/penyetokkan` | barang masuk manual: `{items:[{idBarang, qty}]}` |
| GET/PUT/PATCH | `/api/setting-harga` | PUT set draft; PATCH `?idBarang=` terapkan (pindah ke historinya harga); GET list dgn draft + aktif |

### Laporan
| Method | Endpoint | Ket |
|---|---|---|
| GET | `/api/laporan/:jenis` | `penjualan` / `pembelian`; query `dari` & `sampai` (YYYY-MM-DD, opsional) ; kembalian: `ringkasan` (harian/bulanan/tahunan/seluruhnya), `trenBulanan` 12 bln, `daftar`, `dibuatPada` |
| GET | `/api/laporan/histori-print` | `?jenis=pemasukan|pengeluaran` |
| POST | `/api/laporan/histori-print` | `{jenis, dariTanggal, sampaiTanggal}` Ã¢â€ â€™ kode print |

### Platform (hanya superadmin)
| Method | Endpoint | Ket |
|---|---|---|
| GET/PATCH | `/api/platform/paket` | harga paket |
| GET/PATCH | `/api/platform/toko` | semua toko (suspend/aktif) |
| POST/GET/PATCH/DELETE | `/api/platform/rekening` | rekening bank |
| GET/PATCH | `/api/platform/invoice` | verifikasi pembayaran `{nomorInvoice, verifikasi: true}` Ã¢â€ â€™ langganan +30hari |
| GET | `/api/platform/log` | audit log |

### Billing toko + utilitas
| Method | Endpoint | Ket |
|---|---|---|
| GET/POST | `/api/billing` | GET status langganan + invoices + rekening + paket; POST upload bukti transfer (multipart `nomorInvoice` + `bukti`) Ã¢â€ â€™ MENUNGGU_VERIFIKASI |
| GET | `/api/file/*path` | serve `upload_data/` Ã¢â‚¬â€ butuh sesi, anti path-traversal (foto barang & bukti transfer) |
| GET/POST | `/api/cron/kedaluwarsa` | harian: TRIALÃ¢â€ â€™JATUH_TEMPOÃ¢â€ â€™EXPIRED + buat invoice; POST butuh header **`x-cron-secret`** atau login platform |
| GET | `/healthz` (Go, :8080) | `{ok:true, db:"up"}` |

### Error contract (paritas Node)
| Situasi | Status | Pesan |
|---|---|---|
| Belum ses | 401 | `"Belum login."` (baca) / `"Belum login atau bukan konteks toko."` (tulis) / `"Belum login"` (menu, hak-akses) |
| Akses di tolak grup | 403 | `"Tidak punya izin mengelola grup."`; izin aksi lain = pesan izin zod |
| Login salah | 401 | `"Email atau password salah! Atau akun tidak aktif."` |
| Akun nonaktif | 403 | `"Akun tidak aktif. Hubungi pemilik toko."` |
| Cron tanpa secret | 403 | `"Butuh header x-cron-secret atau login platform."` |
| Kesalahan server | 500 | `"Terjadi kesalahan server."` |
| Body tidak valid | 400 | `"Data tidak valid"` atau pesan zod (mis. `"Nama toko terlalu panjang (maksimal 150 karakter).`) |

---


## Pengembangan Selanjutnya

Lihat [PENGEMBANGAN.md](./PENGEMBANGAN.md) untuk daftar tugas lanjutan (intip password, CRUD rute POS, akun induk/anak, sidebar mobile, pemisahan ubah password).

Catatan arsitektur terkini: kompresi gambar dilakukan **client-side via compressorjs** (tanpa sharp/server-side); frontend murni tanpa akses DB; semua data via env BACKEND_URL; login pengelola tersembunyi di /masuk-pengelola (noindex, tidak dilink).

## Ã°Å¸â€â€˜ Akun Login

| Email | Password | Peran | Catatan |
|---|---|---|---|
 | superadmin@outlixa.test | superadmin123 | **Superadmin Platform** | login di halaman pengelola tersembunyi (path tidak dipublikasikan) -> redirect /platform/dashboard. Kelola toko, paket, invoice, rekening, log |
| `owner@toko-demo.test` | `password123` | **Owner Toko Demo** (grup Developer) | dibuat `bun run db:seed` â€” aktif sekarang (data demo dipulihkan 3 Nov 2026); langganan Pro perpanjangan uji s.d. 5 Des 2026 |
| `uji@rikotest.com` | `password123` | Owner (Toko Uji Coba Riko, TRIAL) | password di-reset ke `password123` saat uji lokal (7 Nov 2026) - ganti lewat menu Ubah Password bila perlu |
| `riko@outlixa.test` | `password123` | Owner **Toko Riko Baru** | contoh riil alur `/register` (7 Nov 2026, TRIAL s.d. 21 Nov 2026); toko baru otomatis dapat Pcs/Box + kategori Umum |
| `sari@toko-demo.test` | `password123` | Kasir Toko Demo (grup KASIR) | melihat batas hak akses kasir; password bisa diganti owner demo via `/pos/pengguna` |
| `kasir1@toko-demo.test` | `password123` | Kasir Toko Demo (grup KASIR) | akun uji buat kasir (7 Nov 2026) — untuk coba mode kasir |
| `kasir2@toko-demo.test` | `password123` | Kasir Toko Demo (grup KASIR) | akun uji kedua (7 Nov 2026) |
| `toko@baru.test` | `password123` | Owner **Toko Baru** | hasil uji `/register` (7 Nov 2026, TRIAL s.d. 21 Nov 2026) — seed otomatis aktif |
| *baru* | Ã¢â‚¬â€ | Owner toko baru | daftar di `/register` Ã¢â€ â€™ otomatis trial 14 hari paket Pro |

Reset data awal (idempotent Ã¢â‚¬â€ yang sudah ada tidak dibuat lagi):

```powershell
cd website; bun run db:seed    # + superadmin + toko demo + paket + menu
```

Login tunggal via backend Go (cookie ms_session diberikan backend, proxy
same-origin dari Next). Password hash bcrypt & chain legacy
MD5Ã¢â€ â€™SHA1Ã¢â€ â€™SHA256Ã¢â€ â€™SHA512Ã¢â€ â€™SHA1 diport identik (data akun aplikasi lama tetap bisa login).

> **Setiap pukul 00.00 WIB** semua sesi mati (cookie & JWT exp) Ã¢â‚¬â€ semua user re-login halaman pagi sesuai desain.

---

*Dibuat dengan Ã¢ÂÂ¤Ã¯Â¸Â oleh Outlixa Ã¢â‚¬â€ Ã‚Â© 2026*
