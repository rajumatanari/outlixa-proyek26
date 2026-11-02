# Outlixa POS SaaS

Sistem POS website SaaS multi-toko (migrasi dari MediaSoft POS standalone).

| Folder | Isi |
|---|---|
| `website/` | Frontend Next.js (App Router) â€” tanpa akses DB, semua data via backend Go. `bun run dev` dari folder ini. |
| `backend_go/` | Backend Go (Gin + GORM, JWT cookie reset 00.00 WIB). `go run ./cmd/server`. |
| `android/` | Versi Android â€” dikerjakan anggota tim lain. |
| `db/` | Dump skema SQL MariaDB (`outlixa_pos_online.sql`). |
| `design-system/` | Design system glassmorphism (MASTER.md + per halaman). |

Dokumen rencana utama: `plan.md`, `progress.md`, `backend-go.md`, `android.md`.

## Menjalankan cepat (dev)

```powershell
# Semua lewat satu menu (Next.js + Go): mulai/mati/status + info RAM
.\run-system.bat            # atau: powershell -NoProfile -ExecutionPolicy Bypass -File .\run-system.ps1

# Atau manual (port dari variabel PORT di env file masing-masing):
cd website && bun install && bun run dev    # PORT .env.development â†’ default 3000
cd backend_go && go run ./cmd/server        # PORT .env â†’ default 8080 (run-system mengekspor env)
```

Detail ENV: `website/.env.example` dan `backend_go/.env.example` (semua variabel terpakai;
port layanan diatur lewat `PORT`).

---

## ðŸ“ Struktur Folder (detail)

```
Outlixa_POS_SaaS/
â”œâ”€â”€ README.md Â· plan.md Â· progress.md Â· backend-go.md Â· android.md
â”œâ”€â”€ run-system.ps1 / .bat           menu start/stop/status Next.js + Go, log & RAM di .run/
â”œâ”€â”€ .run/                           log web.log + go.log, berkas pid
â”œâ”€â”€ .env.example                    (tidak dipakai â€” env tiap folder)
â”œâ”€â”€ website/                        # --- FRONTEND (Next.js, TANPA akses DB) ---
â”‚   â”œâ”€â”€ package.json Â· bun.lock
â”‚   â”œâ”€â”€ next.config.mjs             rewrites /api/* â†’ BACKEND_URL (proxy ke Go)
â”‚   â”œâ”€â”€ .env.development/.production  PORT, BACKEND_URL, NEXT_PUBLIC_* (tanpa DB)
â”‚   â”œâ”€â”€ drizzle.config.ts           alat DB lokal (push/studio) â€” dari backend_go/.env
â”‚   â”œâ”€â”€ src/
â”‚   â”‚   â”œâ”€â”€ middleware.ts           guard cookie hadir (verifikasi via backend)
â”‚   â”‚   â”œâ”€â”€ config/env.ts           validasi ENV terpusat (Zod)
â”‚   â”‚   â”œâ”€â”€ drizzle/                schema.ts (29 tabel), relations.ts, db.ts (alat),
â”‚   â”‚   â”‚                           seed.ts
â”‚   â”‚   â”œâ”€â”€ lib/
â”‚   â”‚   â”‚   â”œâ”€â”€ backend.ts          jembatan server â†’ backend Go (sesi, guard,
â”‚   â”‚   â”‚   â”‚                       apiGet) â€” URL dari env BACKEND_URL
â”‚   â”‚   â”‚   â”œâ”€â”€ queries.ts          helper TanStack Query (client)
â”‚   â”‚   â”‚   â”œâ”€â”€ format.ts           rupiah & tanggal WIB
â”‚   â”‚   â”‚   â””â”€â”€ validators/         skema zod (auth, master data)
â”‚   â”‚   â”œâ”€â”€ components/
â”‚   â”‚   â”‚   â”œâ”€â”€ ui/                 GlassCard/Modal/Button, DataTable (server-side: kolom #, search, paginasi â€” atau mode client warisan), Flatpickr, QrCodeâ€¦
â”‚   â”‚   â”‚   â”œâ”€â”€ pos/                Sidebar (items dari /api/menu/sidebar), KasirPOS,
â”‚   â”‚   â”‚   â”‚                       keranjang, struk, penggunaâ€¦
â”‚   â”‚   â”‚   â””â”€â”€ platform/           TokoManager, PaketManager, InvoiceManagerâ€¦
â”‚   â”‚   â””â”€â”€ app/
â”‚   â”‚       â”œâ”€â”€ page.tsx Â· pricing/ (paket via /api/paket) Â· sitemap Â· robots
â”‚   â”‚       â”œâ”€â”€ (auth)/login Â· register
â”‚   â”‚       â”œâ”€â”€ (pos)/pos/          dashboard (via /api/dashboard/pos), barang, â€¦
â”‚   â”‚       â”œâ”€â”€ (platform)/platform/  dashboard (via /api/dashboard/platform),
â”‚   â”‚       â”‚                         toko, paket, invoice, rekening, log
â”‚   â”‚       â””â”€â”€ api/                (tidak ada â€” semua API milik backend Go,
â”‚   â”‚                                frontend hanya proxy same-origin)
â”‚   â””â”€â”€ upload_data/?               file upload dilayani backend Go
â”œâ”€â”€ backend_go/                     # --- BACKEND GO (satu-satunya API) ---
â”‚   â”œâ”€â”€ cmd/
â”‚   â”‚   â”œâ”€â”€ server/main.go          router 70 endpoint, DSN, /healthz, graceful shutdown
â”‚   â”‚   â”œâ”€â”€ cleanup/main.go         hapus sisa data toko uji (go run ./cmd/cleanup <email>)
â”‚   â”‚   â””â”€â”€ query/main.go           SQL CLI debug (go run ./cmd/query "<sql>")
â”‚   â”œâ”€â”€ internal/
â”‚   â”‚   â”œâ”€â”€ auth/                   JWT HS256 sign/verify, cookie ms_session,
â”‚   â”‚   â”‚                           exp = 00.00 WIB berikut, bcrypt + chain legacy
â”‚   â”‚   â”œâ”€â”€ handler/
â”‚   â”‚   â”‚   â”œâ”€â”€ auth.go             login/register/logout/me
â”‚   â”‚   â”‚   â”œâ”€â”€ guard.go            guardBaca/guardAksi/guardLangganan/cekIzin (port
â”‚   â”‚   â”‚   â”‚                       lib/api-guard.ts) + info langganan
â”‚   â”‚   â”‚   â”œâ”€â”€ kode.go             kode urut per toko (JUAL-/BELI-/SUP-â€¦)
â”‚   â”‚   â”‚   â”œâ”€â”€ upload.go           simpan file aman (anti path traversal)
â”‚   â”‚   â”‚   â”œâ”€â”€ masters.go          satuan/kategori/supplier/identitas
â”‚   â”‚   â”‚   â”œâ”€â”€ barang.go           barang CRUD + foto multipart + list join
â”‚   â”‚   â”‚   â”œâ”€â”€ kasir.go (barang)   grid barang kasir
â”‚   â”‚   â”‚   â”œâ”€â”€ transaksi.go        penjualan/pembelian/penyetokkan
â”‚   â”‚   â”‚   â”œâ”€â”€ settingharga.go     draftâ†’terapkan + histori harga
â”‚   â”‚   â”‚   â”œâ”€â”€ pengguna.go         pengguna/grup/hak-akses/menu
â”‚   â”‚   â”‚   â”œâ”€â”€ laporan.go          laporan [jenis] + histori-print
â”‚   â”‚   â”‚   â”œâ”€â”€ file.go             serve upload_data
â”‚   â”‚   â”‚   â”œâ”€â”€ platform.go         toko/paket/invoice/rekening/log platform
â”‚   â”‚   â”‚   â”œâ”€â”€ billing.go          billing toko + cron kedaluwarsa
â”‚   â”‚   â”‚   â””â”€â”€ constants.go        daftar menuCode (20 kode)
â”‚   â”‚   â”œâ”€â”€ repository/             models.go â€” model GORM semua tabel (kolom eksplisit)
â”‚   â”‚   â”œâ”€â”€ services/               billing.ts port
â”‚   â”‚   â”œâ”€â”€ timeutil/               DT (DATETIME â†’ ISO millis), DATE (YYYY-MM-DD),
â”‚   â”‚   â”‚                           helper kalender WIB (pseudo-shift UTC+7)
â”‚   â”‚   â””â”€â”€ config/                 env â†’ DSN Go, port, cookie secure, CRON secret
â”‚   â”œâ”€â”€ .env                        DATABASE_URL/JWT_SECRET/CRON_SECRET (dev)
â”‚   â”œâ”€â”€ .env.example Â· README.md Â· go.mod
â”‚   â”œâ”€â”€ outlixa-server.exe          binary build (go build -o outlixa-server.exe ./cmd/server)
â”‚   â””â”€â”€ smoke_pos.ps1               smoke end-to-end 41 cek (param -Base untuk :3000/:8080)
â”œâ”€â”€ android/                        area anggota lain (README pointer)
â”œâ”€â”€ db/outlixa_pos_online.sql       dump skema + seed MariaDB
â””â”€â”€ design-system/                  MASTER.md + penghalaman
```

## Diagram alur (cut-over penuh selesai)

```
Browser â”€â”€http localhost:3000â”€â”€â–¶ Next.js (frontend murni)
                                    â”‚  next.config.mjs rewrites /api/*
                                    â–¼ env BACKEND_URL = http://127.0.0.1:8080
                                 Backend Go :8080 (Gin + GORM) â€” satu-satunya API
                                    â”‚
                                    â–¼
                         MariaDB outlixa_pos_online (hanya backend)

Server component Next (layout/dashboard) fetch data backend langsung via
lib/backend.ts memakai env BACKEND_URL â€” URL TIDAK di-hardcode di kode.
Cookie sama (ms_session) diteruskan ke backend â€” sama persis, tanpa CORS.
```

---

## ðŸ—„ï¸ Database â€” `outlixa_pos_online` (MariaDB, 29 tabel)

Skema sumber kebenaran: `website/src/drizzle/schema.ts`; dump: `db/outlixa_pos_online.sql`.
Semua tabel POS & platform membawa kolom **`id_toko`** (isolasi tenant). Timestamp disimpan sebagai string UTC `YYYY-MM-DD HH:MM:SS` (sesuai konvensi Node); tampilan WIB dihitung+7 jam.

### SaaS (8 tabel)

**saas_paket** â€” paket langganan
| Kolom | Tipe | Ket |
|---|---|---|
| id | int PK AI | |
| kode_paket | varchar(30) | `BASIC` / `PRO` / `BUSINESS` |
| nama_paket | varchar(100) | |
| harga_bulanan | decimal(12,2) | BASIC 49000 / PRO 99000 / BUSINESS 199000 |
| max_user / max_barang | int | batas kuota |
| fitur | longtext JSON | daftar fitur |
| is_active Â· urutan | tinyint / int | |

**saas_toko** â€” tenant
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| slug | varchar(80) | unik, `toko-<slug>` |
| nama_toko | varchar(150) | |
| email_owner | varchar(120) | |
| telepon Â· alamat | varchar(20) / text | |
| status | enum | `TRIAL` / `AKTIF` / `SUSPENDED` |
| trial_sampai | datetime | batas trial 14 hari |
| dibuat_pada | datetime | |

**saas_langganan**
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko Â· id_paket | bigint / int | |
| tgl_mulai Â· tgl_berakhir | date | mode string `YYYY-MM-DD` |
| status | enum | `TRIAL` / `AKTIF` / `JATUH_TEMPO` / `EXPIRED` / `DIBATALKAN` |

**saas_invoice**
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| nomor_invoice | varchar(40) | `INV-YYYYMM-0001` |
| id_toko Â· id_langganan | bigint | |
| periode | char(7) | `YYYY-MM` |
| jumlah Â· total | decimal(12,2) | |
| status | enum | `UNPAID` / `MENUNGGU_VERIFIKASI` / `PAID` / `OVERDUE` / `DIBATALKAN` |
| jatuh_tempo | date | |
| metode_pembayaran Â· bukti_bayaran | varchar | |
| diverifikasi_oleh Â· verified_at | bigint / datetime | admin platform |
| catatan Â· dibuat_pada | text / datetime | |

**saas_rekening**
| Kolom | Tipe | Ket |
|---|---|---|
| id | int PK AI | |
| nama_bank Â· no_rekening Â· atas_nama | varchar | |
| is_active | tinyint | |

**saas_admin_platform** â€” akun superadmin platform
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| nama Â· email | varchar | |
| kata_sandi | varchar(255) | bcrypt |
| status_aktif | tinyint | |
| dibuat_pada | datetime | |

**saas_log_aktivitas** â€” audit platform
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko | bigint (nullable) | |
| actor | varchar(120) | email pelaku |
| aksi | varchar(255) | `REKENING_TAMBAH`, `INVOICE_GENERATE`, â€¦ |
| detail | longtext JSON | |
| created_at | datetime | |

**saas_menu** â€” menu & submenu sidebar dinamis
| Kolom | Tipe | Ket |
|---|---|---|
| id | int PK AI | |
| kode | varchar(50) | `nav_barang`, â€¦ 20 kode |
| label Â· ikon | varchar | |
| url | varchar(120) | |
| parent_id | int | submenu |
| urutan Â· aktif | int / tinyint | drag drop sortir |

### POS (21 tabel)

**outlixa_pengguna**
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko | bigint | |
| nama_pengguna | varchar(50) | bukan email |
| email | varchar(120) | login |
| kata_sandi | varchar(255) | bcrypt |
| nama_lengkap Â· grup | varchar(50) | grup = nama grup (string) |
| status_user | varchar(11) | `Aktif` / `Nonaktif` |
| tgl_wkt_simpan Â· tgl_wkt_edit Â· terakhir_login | datetime | |

**outlixa_grup_pengguna**
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko | bigint | |
| nama_grup | varchar(50) | Developer/admin/OP/KASIR atau bebas |

**outlixa_grup_pengguna_hak_akses** â€” matriks izin grup Ã— menu
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko Â· id_grup | bigint | |
| menu_code | varchar(50) | kode saas_menu |
| tampil Â· simpan Â· ubah Â· hapus | varchar(5) | `True`/`False` |

**outlixa_pengguna_hak_akses** â€” hak akses per pengguna individual
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko Â· id_pengguna | bigint | |
| kd_hak | varchar(50) | |
| status | varchar(5) | |

**outlixa_identitas** â€” kop struk/laporan
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko | bigint | |
| namatoko | varchar(255) | |
| alamattoko | text | |
| nomortelptoko Â· nomorwaowner | varchar(30) / varchar(14) | |
| alamatemailowner | varchar(100) | |

**outlixa_satuan**
| Kolom | Tipe | Ket |
|---|---|---|
| kd_satuan | int PK | bukan AI auto global â€” kode per toko |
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
| kd_satuan Â· kd_kategori_barang | int | FK ke master |
| jenis_transaksi | varchar(7) | `MENTAH`/`JADI` |
| nama_pengguna | varchar(50) | |
| tgl_wkt_simpan Â· tgl_wkt_ubah | datetime | |

**outlixa_harga** â€” harga aktif per barang
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko Â· id_barang | bigint | |
| harga_barang Â· harga_modal | decimal(14,2) | |
| potongan | int | % |

**outlixa_harga_temp** â€” draft harga (belum diterapkan)
| Kolom | Tipe | Ket |
|---|---|---|
| kd_harga_temp | bigint PK AI | |
| id_toko Â· id_barang | bigint | |
| harga_barang Â· harga_modal | decimal(14,2) | |
| potongan | int | |
| nama_pengguna Â· tgl_wkt_simpan | varchar / datetime | |

**outlixa_histori_harga**
| Kolom | Tipe | Ket |
|---|---|---|
| kd_histori_harga | bigint PK AI | |
| id_toko Â· id_barang | bigint | |
| tgl_penetappan | datetime | |
| harga_modal Â· harga_jual | decimal(14,2) | |
| disc | int | |

**outlixa_supplier**
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko | bigint | |
| kd_suplier | varchar(50) | `SUP-YYMM-XXXX` |
| nama_suplier | varchar(150) | |
| alamat_suplier Â· no_telp_hp | varchar / varchar(14) | |
| nama_pengguna Â· tgl_wkt_simpan Â· tgl_wkt_edit | | |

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
| sub_total Â· yang_dibayar Â· kembalian | decimal(14,2) | |
| jenis_pembayaran | varchar(20) | `TUNAI` / dsb 4 metode |

**outlixa_penjualan_detail**
| Kolom | Tipe | Ket |
|---|---|---|
| kd_trans_jual_detail | bigint PK AI | |
| id_toko Â· id_penjualan Â· id_barang | bigint | |
| kd_tansaksi_jual Â· kd_barang | varchar | snapshot |
| harga_modal Â· harga_jual | decimal(14,2) | harga saat itu |
| qty | int | |
| disc | int | % item |
| harga_disc Â· total_harga_jual | decimal(14,2) | |
| nama_pengguna Â· tgl_waktu_input | | |

**outlixa_pembelian** (header)
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko | bigint | |
| kd_tansaksi_beli | varchar(50) | `BELI-YYMM-00001` |
| tgl_wkt_transaksi Â· deskripsi | | |
| id_suplier | bigint | |
| username_transaksi | varchar(50) | |
| total_qty | int | |
| sub_total Â· yang_dibayar Â· kembalian | decimal(14,2) | |

**outlixa_pembelian_detail**
| Kolom | Tipe | Ket |
|---|---|---|
| kd_trans_beli_detail | bigint PK AI | |
| id_toko Â· id_pembelian Â· id_barang | bigint | |
| kd_tansaksi_beli Â· kd_barang | varchar | |
| harga_beli | decimal(14,2) | update harga modal |
| qty Â· disc | int | |
| harga_disc Â· total_harga_beli | decimal(14,2) | |
| nama_pengguna Â· tgl_waktu_input | | |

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
| id_toko Â· id_penyetokkan Â· id_barang | bigint | |
| kd_penyetokkan Â· kd_barang | varchar | |
| qty Â· stok_tersisa Â· total_stok | int | |
| nama_pengguna Â· tgl_wkt_input | | |

**outlixa_historiprint_pemasukan**
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko | bigint | |
| tgl_wkt_print | datetime | |
| username_print | varchar(50) | |
| kd_print_masuk | varchar(25) | `PRN-M-YYMM-XXXX` |
| dari_tanggal Â· sampai_tanggal | date | |

**outlixa_historiprint_pengeluaran** â€” sama + `kd_print_keluar` (`PRN-K-YYMM-XXXX`)

**outlixa_historiprint_gantishift**
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko | bigint | |
| tgl_wkt_print | datetime | |
| username_print | varchar(50) | |
| kd_print_ganti_shift | varchar(25) | `PRN-S-YYMM-XXXX` |

---

## ðŸ”Œ API Backend (66 endpoint â€” Go & Node kontrak identik)

Base URL dev: **`http://localhost:3000/api`** (proxy Next â†’ `:8080` Go). Auth via cookie **`ms_session`** (JWT HS256, kedaluwarsa 00.00 WIB berikut, HttpOnly, SameSite=Lax).
Guard umum: baca butuh sesi toko (`guardBaca`), tulis butuh izin grup per menuCode + cek langganan (TRIAL/AKTIF boleh; JATUH_TEMPO 7 hari read-only; terlalu telat LOCKED).
Paginasi server-side (paritas Node & Go): GET list pada barang/supplier/kategori/satuan/pengguna/penjualan/pembelian/setting-harga + platform toko/invoice/rekening/paket/log mendukung `?page=1&limit=10&q=teks` â†’ `{ok, data, total}`; **tanpa params â†’ list penuh tanpa `total`** (perilaku lama, dropdown aman).

### Auth
| Method | Endpoint | Ket |
|---|---|---|
| POST | `/api/auth/login` | body `{email, password}` â†’ cookie + data sesi (akun toko saja) |
| POST | `/api/auth/login-pengelola` | body `{email, password}` â†’ cookie + data sesi (akun platform/pengelola saja; endpoint rahasia, dipanggil dari halaman login tersembunyi) |
| POST | `/api/auth/register` | `{namaToko, emailOwner, namaLengkap, password, konfirmasiPassword}` â†’ buat toko TRIAL 14 hari + owner Developer + 4 grup default (Developer/admin/OP/KASIR) + 80 baris hak akses + identitas + langganan PRO TRIAL |
| POST | `/api/auth/logout` | hapus cookie |
| GET | `/api/auth/me` | data sesi; TOKO ikut bawa `toko`, `izin` (peta kodeâ†’4 aksi) & `langganan` (status/namaPaket/tglBakhir/sisaHari/pesan) â€” dipakai guard halaman frontend |
| GET | `/api/menu/sidebar` | pohon menu sidebar (aktif, disaring izin tampil grup) |
| GET | `/api/dashboard/pos` | agregat toko: jmlBarang/jmlPengguna/jualHariIni/omzetBulan/jual12 |
| GET | `/api/dashboard/platform` | agregat platform: toko per status, tagihan, MRR, pendapatan, tokoBaru |
| GET | `/api/paket` | paket aktif untuk halaman /pricing (publik) |

### Master data
| Method | Endpoint | Ket |
|---|---|---|
| GET/POST/PATCH/DELETE | `/api/satuan` | GET list; POST `{namaSatuan}`; PATCH `{kdSatuan, namaSatuan}`; DELETE `{kdSatuan}` |
| GET/POST/PATCH/DELETE | `/api/kategori` | `{kategoriBarang}` / `{kdKategoriBarang,â€¦}` |
| GET/POST/PATCH/DELETE | `/api/supplier` | `{namaSuplier, alamatSuplier, noTelpHp}` |
| GET/POST/PATCH/DELETE | `/api/barang` | POST multipart: `namaBarang, deskripsiBarang?, kdSatuan, kdKategoriBarang, stokAwal, foto?` (jpg/png/webp/pdf â‰¤3MB) |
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
| POST/GET/DELETE | `/api/penjualan` | POST `{items:[{idBarang, qty, disc}], yangDibayar, jenisPembayaran}` â†’ `{kode, subTotal, kembalian}`; stok âˆ’; DELETE `?id=` rollback stok |
| POST/GET/DELETE | `/api/pembelian` | POST `{idSuplier, items:[{idBarang, qty, hargaBeli, disc}]}` â†’ stok +, harga modal ikut; DELETE rollback |
| POST/GET | `/api/penyetokkan` | barang masuk manual: `{items:[{idBarang, qty}]}` |
| GET/PUT/PATCH | `/api/setting-harga` | PUT set draft; PATCH `?idBarang=` terapkan (pindah ke historinya harga); GET list dgn draft + aktif |

### Laporan
| Method | Endpoint | Ket |
|---|---|---|
| GET | `/api/laporan/:jenis` | `penjualan` / `pembelian`; query `dari` & `sampai` (YYYY-MM-DD, opsional) ; kembalian: `ringkasan` (harian/bulanan/tahunan/seluruhnya), `trenBulanan` 12 bln, `daftar`, `dibuatPada` |
| GET | `/api/laporan/histori-print` | `?jenis=pemasukan|pengeluaran` |
| POST | `/api/laporan/histori-print` | `{jenis, dariTanggal, sampaiTanggal}` â†’ kode print |

### Platform (hanya superadmin)
| Method | Endpoint | Ket |
|---|---|---|
| GET/PATCH | `/api/platform/paket` | harga paket |
| GET/PATCH | `/api/platform/toko` | semua toko (suspend/aktif) |
| POST/GET/PATCH/DELETE | `/api/platform/rekening` | rekening bank |
| GET/PATCH | `/api/platform/invoice` | verifikasi pembayaran `{nomorInvoice, verifikasi: true}` â†’ langganan +30hari |
| GET | `/api/platform/log` | audit log |

### Billing toko + utilitas
| Method | Endpoint | Ket |
|---|---|---|
| GET/POST | `/api/billing` | GET status langganan + invoices + rekening + paket; POST upload bukti transfer (multipart `nomorInvoice` + `bukti`) â†’ MENUNGGU_VERIFIKASI |
| GET | `/api/file/*path` | serve `upload_data/` â€” butuh sesi, anti path-traversal (foto barang & bukti transfer) |
| GET/POST | `/api/cron/kedaluwarsa` | harian: TRIALâ†’JATUH_TEMPOâ†’EXPIRED + buat invoice; POST butuh header **`x-cron-secret`** atau login platform |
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

## ðŸ”‘ Akun Login

| Email | Password | Peran | Catatan |
|---|---|---|---|
 | superadmin@outlixa.test | superadmin123 | **Superadmin Platform** | login di halaman pengelola tersembunyi (path tidak dipublikasikan) -> redirect /platform/dashboard. Kelola toko, paket, invoice, rekening, log |
| `owner@toko-demo.test` | `password123` | **Owner Toko Demo** (grup Developer) | dibuat `bun run db:seed`. **Saat ini belum ada di DB** (data demo terhapus 1 Nov 2026 saat pembersihan smoke) â€” jalankan seed ulang untuk hidupkan |
| *akun milikmu* | *milikmu* | Owner `uji@rikotest.com` (Toko Uji Coba Riko, TRIAL) | password tak tercatat di repo â€” hanya kamu yang tahu |
| *baru* | â€” | Owner toko baru | daftar di `/register` â†’ otomatis trial 14 hari paket Pro |

Reset data awal (idempotent â€” yang sudah ada tidak dibuat lagi):

```powershell
cd website; bun run db:seed    # + superadmin + toko demo + paket + menu
```

Login tunggal via backend Go (cookie ms_session diberikan backend, proxy
same-origin dari Next). Password hash bcrypt & chain legacy
MD5â†’SHA1â†’SHA256â†’SHA512â†’SHA1 diport identik (data akun aplikasi lama tetap bisa login).

> **Setiap pukul 00.00 WIB** semua sesi mati (cookie & JWT exp) â€” semua user re-login halaman pagi sesuai desain.

---

*Dibuat dengan â¤ï¸ oleh Outlixa â€” Â© 2026*
