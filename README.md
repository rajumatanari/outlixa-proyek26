# Stronex POS SaaS

Sistem POS website SaaS multi-toko (migrasi dari MediaSoft POS standalone).

| Folder | Isi |
|---|---|
| `website/` | Frontend Next.js (App Router) — tanpa akses DB, semua data via backend Go. `bun run dev` dari folder ini. |
| `backend_go/` | Backend Go (Gin + GORM, JWT cookie reset 00.00 WIB). `go run ./cmd/server`. |
| `android/` | Versi Android — dikerjakan anggota tim lain. |
| `db/` | Dump skema SQL MariaDB (`stronex_pos_online.sql`). |
| `design-system/` | Design system glassmorphism (MASTER.md + per halaman). |

Dokumen rencana utama: `plan.md`, `progress.md`, `backend-go.md`, `android.md`.

Fitur terbaru (Desember 2026): geser drawer mobile ala Android (`useDrawerGeser`) di sidebar POS & platform, dan tampilan list-kartunya `DataTable` di bawah layar `lg` (tabel tetap di desktop).

## Menjalankan cepat

Semua nilai sensitif hanya tinggal di file ENV masing-masing (gitignored, chmod 600).
Template tanpa secret: `backend_go/.env.example` dan `website/.env.example`.

| File | Isi |
|---|---|
| `backend_go/.env` | `DATABASE_URL`, `JWT_SECRET`, `CRON_SECRET`, `ALLOWED_ORIGINS`, `TRUSTED_PROXIES`, `COOKIE_SECURE`, `PORT`, `UPLOAD_PATH`, `MAX_UPLOAD_SIZE`, `TRIAL_DAYS`, `SEED_*` |
| `website/.env.local` | `NODE_ENV`, `PORT`, `BACKEND_URL`, `NEXT_PUBLIC_*` (tanpa kredensial DB) |

Aturan penting:
- `JWT_SECRET` dan `CRON_SECRET` wajib acak minimal 32 karakter.
- `ALLOWED_ORIGINS` harus memuat origin frontend (lokal: `http://localhost:3014,http://127.0.0.1:3014`).
- `COOKIE_SECURE=false` hanya untuk HTTP lokal.
- Backend Go membaca environment dari systemd `EnvironmentFile`; restart layanan setelah ubah `.env`.
- `BACKEND_URL` di website dibaca saat build; build ulang website setelah mengubahnya.

Layanan Linux saat ini (systemd, lokal):
```bash
sudo systemctl restart stronex-backend stronex-frontend
# Website :3014 -> proxy /api/* ke Backend Go :8081
curl http://127.0.0.1:8081/healthz
```

Dev manual:
```bash
cd backend_go && go run ./cmd/server                              # PORT dari backend_go/.env (lokal 8081)
cd website && bun install && bun run build && bun run start       # PORT dari website/.env.local (lokal 3014)
```

Windows: `run-system.bat` membaca `backend_go/.env` dan `website/.env.development`.
Port layanan mengikuti nilai `PORT` di file ENV masing-masing.

> **Cara buka web manual untuk pemula:** lihat [CARA-PAKAI.md](./CARA-PAKAI.md) —
> langkah dobel-klik `run-system.bat`, alamat login, dan daftar masalah umum.

---

## 📁 Struktur Folder (detail)

```
Stronex_POS_SaaS/
├── README.md · plan.md · progress.md · backend-go.md · android.md
├── run-system.ps1 / .bat           menu start/stop/status Next.js + Go, log & RAM di .run/
├── .run/                           log web.log + go.log, berkas pid
├── .env.example                    (tidak dipakai — env tiap folder)
├── website/                        # --- FRONTEND (Next.js, TANPA akses DB) ---
│   ├── package.json · bun.lock
│   ├── next.config.mjs             rewrites /api/* → BACKEND_URL (proxy ke Go)
│   ├── .env.local                    PORT, BACKEND_URL, NEXT_PUBLIC_* (tanpa DB; gitignored)
│   ├── drizzle.config.ts           alat DB lokal (push/studio) — dari backend_go/.env
│   ├── src/
│   │   ├── proxy.ts                 guard cookie hadir (verifikasi via backend)
│   │   ├── config/env.ts           validasi ENV terpusat (Zod)
│   │   ├── drizzle/                schema.ts (29 tabel), relations.ts, db.ts (alat),
│   │   │                           seed.ts
│   │   ├── lib/
│   │   │   ├── backend.ts          jembatan server → backend Go (sesi, guard,
│   │   │   │                       apiGet) — URL dari env BACKEND_URL
│   │   │   ├── queries.ts          helper TanStack Query (client)
│   │   │   ├── format.ts           rupiah & tanggal WIB
│   │   │   └── validators/         skema zod (auth, master data)
│   │   ├── components/
│   │   │   ├── ui/                 GlassCard/Modal/Button, DataTable (server-side: kolom #, search, paginasi — atau mode client warisan), Flatpickr, QrCode…
│   │   │   ├── pos/                Sidebar (items dari /api/menu/sidebar), KasirPOS,
│   │   │   │                       keranjang, struk, pengguna…
│   │   │   └── platform/           TokoManager, PaketManager, InvoiceManager…
│   │   └── app/
│   │       ├── page.tsx · pricing/ (paket via /api/paket) · sitemap · robots
│   │       ├── (auth)/login · register
│   │       ├── (pos)/pos/          dashboard (via /api/dashboard/pos), barang, …
│   │       ├── (platform)/platform/  dashboard (via /api/dashboard/platform),
│   │       │                         toko, paket, invoice, rekening, log
│   │       └── api/                (tidak ada — semua API milik backend Go,
│   │                                frontend hanya proxy same-origin)
│   └── upload_data/?               file upload dilayani backend Go
├── backend_go/                     # --- BACKEND GO (satu-satunya API) ---
│   ├── cmd/
│   │   ├── server/main.go          router 70 endpoint, DSN, /healthz, graceful shutdown
│   │   ├── cleanup/main.go         hapus sisa data toko uji (go run ./cmd/cleanup <email>)
│   │   └── query/main.go           SQL CLI debug (go run ./cmd/query "<sql>")
│   ├── internal/
│   │   ├── auth/                   JWT HS256 sign/verify, cookie ms_session,
│   │   │                           exp = 00.00 WIB berikut, bcrypt + chain legacy
│   │   ├── handler/
│   │   │   ├── auth.go             login/register/logout/me
│   │   │   ├── guard.go            guardBaca/guardAksi/guardLangganan/cekIzin (port
│   │   │   │                       lib/api-guard.ts) + info langganan
│   │   │   ├── kode.go             kode urut per toko (JUAL-/BELI-/SUP-…)
│   │   │   ├── upload.go           simpan file aman (anti path traversal)
│   │   │   ├── masters.go          satuan/kategori/supplier/identitas
│   │   │   ├── barang.go           barang CRUD + foto multipart + list join
│   │   │   ├── kasir.go (barang)   grid barang kasir
│   │   │   ├── transaksi.go        penjualan/pembelian/penyetokkan
│   │   │   ├── settingharga.go     draft→terapkan + histori harga
│   │   │   ├── pengguna.go         pengguna/grup/hak-akses/menu
│   │   │   ├── laporan.go          laporan [jenis] + histori-print
│   │   │   ├── file.go             serve upload_data
│   │   │   ├── platform.go         toko/paket/invoice/rekening/log platform
│   │   │   ├── billing.go          billing toko + cron kedaluwarsa
│   │   │   └── constants.go        daftar menuCode (20 kode)
│   │   ├── repository/             models.go — model GORM semua tabel (kolom eksplisit)
│   │   ├── services/               billing.ts port
│   │   ├── timeutil/               DT (DATETIME → ISO millis), DATE (YYYY-MM-DD),
│   │   │                           helper kalender WIB (pseudo-shift UTC+7)
│   │   └── config/                 env → DSN Go, port, cookie secure, CRON secret
│   ├── .env                        semua variabel sensitif: DATABASE_URL, JWT_SECRET,
                            CRON_SECRET, ALLOWED_ORIGINS, TRUSTED_PROXIES,
                            COOKIE_SECURE, SEED_* (gitignored, chmod 600)
│   ├── .env.example · README.md · go.mod
│   ├── stronex-server.exe          binary build (go build -o stronex-server.exe ./cmd/server)
│   └── smoke_pos.ps1               smoke end-to-end 41 cek (param -Base, lokal :3014/:8081)
├── android/                        area anggota lain (README pointer)
├── db/stronex_pos_online.sql       dump skema + seed MariaDB
└── design-system/                  MASTER.md + penghalaman
```

## Diagram alur (cut-over penuh selesai)

```
Browser ──http localhost:3014──▶ Next.js (frontend murni)
                                    │  next.config.mjs rewrites /api/*
                                    ▼ env BACKEND_URL = http://127.0.0.1:8081
                                 Backend Go :8081 (Gin + GORM) — satu-satunya API
                                    │
                                    ▼
                         MariaDB stronex_pos_online (hanya backend)

Server component Next (layout/dashboard) fetch data backend langsung via
lib/backend.ts memakai env BACKEND_URL — URL TIDAK di-hardcode di kode.
Cookie sama (ms_session) diteruskan ke backend — sama persis, tanpa CORS.
```

---

## 🗄️ Database — `stronex_pos_online` (MariaDB, 29 tabel)

Skema sumber kebenaran: `website/src/drizzle/schema.ts`; dump: `db/stronex_pos_online.sql`.
Semua tabel POS & platform membawa kolom **`id_toko`** (isolasi tenant). Timestamp disimpan sebagai string UTC `YYYY-MM-DD HH:MM:SS` (sesuai konvensi Node); tampilan WIB dihitung+7 jam.

### SaaS (8 tabel)

**saas_paket** — paket langganan
| Kolom | Tipe | Ket |
|---|---|---|
| id | int PK AI | |
| kode_paket | varchar(30) | `BASIC` / `PRO` / `BUSINESS` |
| nama_paket | varchar(100) | |
| harga_bulanan | decimal(12,2) | BASIC 49000 / PRO 99000 / BUSINESS 199000 |
| max_user / max_barang | int | batas kuota |
| fitur | longtext JSON | daftar fitur |
| is_active · urutan | tinyint / int | |

**saas_toko** — tenant
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| slug | varchar(80) | unik, `toko-<slug>` |
| nama_toko | varchar(150) | |
| email_owner | varchar(120) | |
| telepon · alamat | varchar(20) / text | |
| status | enum | `TRIAL` / `AKTIF` / `SUSPENDED` |
| trial_sampai | datetime | batas trial 14 hari |
| dibuat_pada | datetime | |

**saas_langganan**
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko · id_paket | bigint / int | |
| tgl_mulai · tgl_berakhir | date | mode string `YYYY-MM-DD` |
| status | enum | `TRIAL` / `AKTIF` / `JATUH_TEMPO` / `EXPIRED` / `DIBATALKAN` |

**saas_invoice**
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| nomor_invoice | varchar(40) | `INV-YYYYMM-0001` |
| id_toko · id_langganan | bigint | |
| periode | char(7) | `YYYY-MM` |
| jumlah · total | decimal(12,2) | |
| status | enum | `UNPAID` / `MENUNGGU_VERIFIKASI` / `PAID` / `OVERDUE` / `DIBATALKAN` |
| jatuh_tempo | date | |
| metode_pembayaran · bukti_bayaran | varchar | |
| diverifikasi_oleh · verified_at | bigint / datetime | admin platform |
| catatan · dibuat_pada | text / datetime | |

**saas_rekening**
| Kolom | Tipe | Ket |
|---|---|---|
| id | int PK AI | |
| nama_bank · no_rekening · atas_nama | varchar | |
| is_active | tinyint | |

**saas_admin_platform** — akun superadmin platform
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| nama · email | varchar | |
| kata_sandi | varchar(255) | bcrypt |
| status_aktif | tinyint | |
| dibuat_pada | datetime | |

**saas_log_aktivitas** — audit platform
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko | bigint (nullable) | |
| actor | varchar(120) | email pelaku |
| aksi | varchar(255) | `REKENING_TAMBAH`, `INVOICE_GENERATE`, … |
| detail | longtext JSON | |
| created_at | datetime | |

**saas_menu** — menu & submenu sidebar dinamis
| Kolom | Tipe | Ket |
|---|---|---|
| id | int PK AI | |
| kode | varchar(50) | `nav_barang`, … 20 kode |
| label · ikon | varchar | |
| url | varchar(120) | |
| parent_id | int | submenu |
| urutan · aktif | int / tinyint | drag drop sortir |

### POS (21 tabel)

**stronex_pengguna**
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko | bigint | |
| nama_pengguna | varchar(50) | bukan email |
| email | varchar(120) | login |
| kata_sandi | varchar(255) | bcrypt |
| nama_lengkap · grup | varchar(50) | grup = nama grup (string) |
| status_user | varchar(11) | `Aktif` / `Nonaktif` |
| tgl_wkt_simpan · tgl_wkt_edit · terakhir_login | datetime | |

**stronex_grup_pengguna**
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko | bigint | |
| nama_grup | varchar(50) | Developer/admin/OP/KASIR atau bebas |

**stronex_grup_pengguna_hak_akses** — matriks izin grup × menu
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko · id_grup | bigint | |
| menu_code | varchar(50) | kode saas_menu |
| tampil · simpan · ubah · hapus | varchar(5) | `True`/`False` |

**stronex_pengguna_hak_akses** — hak akses per pengguna individual
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko · id_pengguna | bigint | |
| kd_hak | varchar(50) | |
| status | varchar(5) | |

**stronex_identitas** — kop struk/laporan
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko | bigint | |
| namatoko | varchar(255) | |
| alamattoko | text | |
| nomortelptoko · nomorwaowner | varchar(30) / varchar(14) | |
| alamatemailowner | varchar(100) | |

**stronex_satuan**
| Kolom | Tipe | Ket |
|---|---|---|
| kd_satuan | int PK | bukan AI auto global — kode per toko |
| id_toko | bigint | |
| nama_satuan | varchar(30) | |

**stronex_kategori_barang**
| Kolom | Tipe | Ket |
|---|---|---|
| kd_kategori_barang | int PK | baru |
| id_toko | bigint | |
| kategori_barang | varchar(50) | |

**stronex_barang**
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko | bigint | |
| kd_barang | varchar(25) | `BRG-XXXX` |
| nama_barang | varchar(150) | |
| foto_barang | varchar(255) | key upload_data/barang |
| deskripsi_barang | varchar(255) | |
| stok | int | |
| kd_satuan · kd_kategori_barang | int | FK ke master |
| jenis_transaksi | varchar(7) | `MENTAH`/`JADI` |
| nama_pengguna | varchar(50) | |
| tgl_wkt_simpan · tgl_wkt_ubah | datetime | |

**stronex_harga** — harga aktif per barang
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko · id_barang | bigint | |
| harga_barang · harga_modal | decimal(14,2) | |
| potongan | int | % |

**stronex_harga_temp** — draft harga (belum diterapkan)
| Kolom | Tipe | Ket |
|---|---|---|
| kd_harga_temp | bigint PK AI | |
| id_toko · id_barang | bigint | |
| harga_barang · harga_modal | decimal(14,2) | |
| potongan | int | |
| nama_pengguna · tgl_wkt_simpan | varchar / datetime | |

**stronex_histori_harga**
| Kolom | Tipe | Ket |
|---|---|---|
| kd_histori_harga | bigint PK AI | |
| id_toko · id_barang | bigint | |
| tgl_penetappan | datetime | |
| harga_modal · harga_jual | decimal(14,2) | |
| disc | int | |

**stronex_supplier**
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko | bigint | |
| kd_suplier | varchar(50) | `SUP-YYMM-XXXX` |
| nama_suplier | varchar(150) | |
| alamat_suplier · no_telp_hp | varchar / varchar(14) | |
| nama_pengguna · tgl_wkt_simpan · tgl_wkt_edit | | |

**stronex_penjualan** (header)
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko | bigint | |
| kd_tansaksi_jual | varchar(25) | `JUAL-YYMM-00001` |
| tgl_wkt_transaksi | datetime | |
| deskripsi | varchar(255) | |
| username_transaksi | varchar(50) | kasir |
| total_qty | int | |
| sub_total · yang_dibayar · kembalian | decimal(14,2) | |
| jenis_pembayaran | varchar(20) | `TUNAI` / dsb 4 metode |

**stronex_penjualan_detail**
| Kolom | Tipe | Ket |
|---|---|---|
| kd_trans_jual_detail | bigint PK AI | |
| id_toko · id_penjualan · id_barang | bigint | |
| kd_tansaksi_jual · kd_barang | varchar | snapshot |
| harga_modal · harga_jual | decimal(14,2) | harga saat itu |
| qty | int | |
| disc | int | % item |
| harga_disc · total_harga_jual | decimal(14,2) | |
| nama_pengguna · tgl_waktu_input | | |

**stronex_pembelian** (header)
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko | bigint | |
| kd_tansaksi_beli | varchar(50) | `BELI-YYMM-00001` |
| tgl_wkt_transaksi · deskripsi | | |
| id_suplier | bigint | |
| username_transaksi | varchar(50) | |
| total_qty | int | |
| sub_total · yang_dibayar · kembalian | decimal(14,2) | |

**stronex_pembelian_detail**
| Kolom | Tipe | Ket |
|---|---|---|
| kd_trans_beli_detail | bigint PK AI | |
| id_toko · id_pembelian · id_barang | bigint | |
| kd_tansaksi_beli · kd_barang | varchar | |
| harga_beli | decimal(14,2) | update harga modal |
| qty · disc | int | |
| harga_disc · total_harga_beli | decimal(14,2) | |
| nama_pengguna · tgl_waktu_input | | |

**stronex_penyetokkan** (header)
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko | bigint | |
| kd_penyetokkan | varchar(50) | `NYETOK-YYMM-XXXX` |
| tgl_wkt_nyetok | datetime | |
| username_nyetok | varchar(50) | |
| total_inputan_nyetok | int | |

**stronex_penyetokkan_detail**
| Kolom | Tipe | Ket |
|---|---|---|
| kd_nyetok_detail | bigint PK AI | |
| id_toko · id_penyetokkan · id_barang | bigint | |
| kd_penyetokkan · kd_barang | varchar | |
| qty · stok_tersisa · total_stok | int | |
| nama_pengguna · tgl_wkt_input | | |

**stronex_historiprint_pemasukan**
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko | bigint | |
| tgl_wkt_print | datetime | |
| username_print | varchar(50) | |
| kd_print_masuk | varchar(25) | `PRN-M-YYMM-XXXX` |
| dari_tanggal · sampai_tanggal | date | |

**stronex_historiprint_pengeluaran** — sama + `kd_print_keluar` (`PRN-K-YYMM-XXXX`)

**stronex_historiprint_gantishift**
| Kolom | Tipe | Ket |
|---|---|---|
| id | bigint PK AI | |
| id_toko | bigint | |
| tgl_wkt_print | datetime | |
| username_print | varchar(50) | |
| kd_print_ganti_shift | varchar(25) | `PRN-S-YYMM-XXXX` |

---

## 🔌 API Backend (66 endpoint — Go & Node kontrak identik)

Base URL dev: **`http://localhost:3014/api`** (proxy Next ke backend Go `http://127.0.0.1:8081`). Auth via cookie **`ms_session`** (JWT HS256, kedaluwarsa 00.00 WIB berikut, HttpOnly, SameSite=Lax).
Guard umum: baca butuh sesi toko (`guardBaca`), tulis butuh izin grup per menuCode + cek langganan (TRIAL/AKTIF boleh; JATUH_TEMPO 7 hari read-only; terlalu telat LOCKED).
Paginasi server-side (paritas Node & Go): GET list pada barang/supplier/kategori/satuan/pengguna/penjualan/pembelian/setting-harga + platform toko/invoice/rekening/paket/log mendukung `?page=1&limit=10&q=teks` → `{ok, data, total}`; **tanpa params → list penuh tanpa `total`** (perilaku lama, dropdown aman).

### Auth
| Method | Endpoint | Ket |
|---|---|---|
| POST | `/api/auth/login` | body `{email, password}` → cookie + data sesi (akun toko saja) |
| POST | `/api/auth/login-pengelola` | body `{email, password}` → cookie + data sesi (akun platform/pengelola saja; endpoint rahasia, dipanggil dari halaman login tersembunyi) |
| POST | `/api/auth/register` | `{namaToko, emailOwner, namaLengkap, password, konfirmasiPassword}` → buat toko TRIAL 14 hari + owner Developer + 4 grup default (Developer/admin/OP/KASIR) + 80 baris hak akses + identitas + langganan PRO TRIAL |
| POST | `/api/auth/logout` | hapus cookie |
| GET | `/api/auth/me` | data sesi; TOKO ikut bawa `toko`, `izin` (peta kode→4 aksi) & `langganan` (status/namaPaket/tglBakhir/sisaHari/pesan) — dipakai guard halaman frontend |
| GET | `/api/menu/sidebar` | pohon menu sidebar (aktif, disaring izin tampil grup) |
| GET | `/api/dashboard/pos` | agregat toko: jmlBarang/jmlPengguna/jualHariIni/omzetBulan/jual12 |
| GET | `/api/dashboard/platform` | agregat platform: toko per status, tagihan, MRR, pendapatan, tokoBaru |
| GET | `/api/paket` | paket aktif untuk halaman /pricing (publik) |

### Master data
| Method | Endpoint | Ket |
|---|---|---|
| GET/POST/PATCH/DELETE | `/api/satuan` | GET list; POST `{namaSatuan}`; PATCH `{kdSatuan, namaSatuan}`; DELETE `{kdSatuan}` |
| GET/POST/PATCH/DELETE | `/api/kategori` | `{kategoriBarang}` / `{kdKategoriBarang,…}` |
| GET/POST/PATCH/DELETE | `/api/supplier` | `{namaSuplier, alamatSuplier, noTelpHp}` |
| GET/POST/PATCH/DELETE | `/api/barang` | POST multipart: `namaBarang, deskripsiBarang?, kdSatuan, kdKategoriBarang, stokAwal, foto?` (jpg/png/webp/pdf ≤3MB) |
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
| POST/GET/DELETE | `/api/penjualan` | POST `{items:[{idBarang, qty, disc}], yangDibayar, jenisPembayaran}` → `{kode, subTotal, kembalian}`; stok −; DELETE `?id=` rollback stok |
| POST/GET/DELETE | `/api/pembelian` | POST `{idSuplier, items:[{idBarang, qty, hargaBeli, disc}]}` → stok +, harga modal ikut; DELETE rollback |
| POST/GET | `/api/penyetokkan` | barang masuk manual: `{items:[{idBarang, qty}]}` |
| GET/PUT/PATCH | `/api/setting-harga` | PUT set draft; PATCH `?idBarang=` terapkan (pindah ke historinya harga); GET list dgn draft + aktif |

### Laporan
| Method | Endpoint | Ket |
|---|---|---|
| GET | `/api/laporan/:jenis` | `penjualan` / `pembelian`; query `dari` & `sampai` (YYYY-MM-DD, opsional) ; kembalian: `ringkasan` (harian/bulanan/tahunan/seluruhnya), `trenBulanan` 12 bln, `daftar`, `dibuatPada` |
| GET | `/api/laporan/histori-print` | `?jenis=pemasukan|pengeluaran` |
| POST | `/api/laporan/histori-print` | `{jenis, dariTanggal, sampaiTanggal}` → kode print |

### Platform (hanya superadmin)
| Method | Endpoint | Ket |
|---|---|---|
| GET/PATCH | `/api/platform/paket` | harga paket |
| GET/PATCH | `/api/platform/toko` | semua toko (suspend/aktif) |
| POST/GET/PATCH/DELETE | `/api/platform/rekening` | rekening bank |
| GET/PATCH | `/api/platform/invoice` | verifikasi pembayaran `{nomorInvoice, verifikasi: true}` → langganan +30hari |
| GET | `/api/platform/log` | audit log |

### Billing toko + utilitas
| Method | Endpoint | Ket |
|---|---|---|
| GET/POST | `/api/billing` | GET status langganan + invoices + rekening + paket; POST upload bukti transfer (multipart `nomorInvoice` + `bukti`) → MENUNGGU_VERIFIKASI |
| GET | `/api/file/*path` | serve `upload_data/` — butuh sesi, anti path-traversal (foto barang & bukti transfer) |
| GET/POST | `/api/cron/kedaluwarsa` | harian: TRIAL→JATUH_TEMPO→EXPIRED + buat invoice; POST butuh header **`x-cron-secret`** atau login platform |
| GET | `/healthz` (Go, :8081) | `{ok:true, db:"up"}` |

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

## Akun Login

Akun aktif di lingkungan lokal:

| Peran | Email | Password | Halaman login |
|---|---|---|---|
| Super Admin Platform | `superadmin@stronex.test` | `e6a406efac6193d3d2b0b5060728c7a3` | `/masuk-pengelola` |
| Pemilik Toko Demo (grup Developer) | `owner@toko-demo.test` | `bb563e1963b42b0169dd26332d479fbb` | `/login` |

Password juga tersimpan di `backend_go/.env` (`SEED_SUPERADMIN_PASSWORD` dan
`SEED_DEMO_PASSWORD`; file gitignored, chmod 600).

Login toko hanya lewat `POST /api/auth/login`; akun platform hanya lewat
`POST /api/auth/login-pengelola` (halaman `/masuk-pengelola`, noindex, tidak dilink).
Toko demo aktif pada masa TRIAL 14 hari paket Pro.

Untuk instalasi baru: isi `SEED_SUPERADMIN_PASSWORD` dan `SEED_DEMO_PASSWORD`
(minimal 12 karakter) di `backend_go/.env`, lalu jalankan seed:
```bash
cd website && bun run db:seed
```
Email awal dapat disesuaikan lewat `SEED_SUPERADMIN_EMAIL`
(`superadmin@stronex.test`) dan `SEED_DEMO_EMAIL` (`owner@toko-demo.test`).
Ganti password akun awal sebelum dipakai di lingkungan nyata.

Login tunggal via backend Go (cookie ms_session diberikan backend, proxy
same-origin dari Next). Password hash bcrypt & chain legacy
MD5→SHA1→SHA256→SHA512→SHA1 diport identik (data akun aplikasi lama tetap bisa login).

> **Setiap pukul 00.00 WIB** semua sesi mati (cookie & JWT exp) — semua user re-login halaman pagi sesuai desain.

---

*Dibuat dengan ❤️ oleh Root Squad — © 2026*
