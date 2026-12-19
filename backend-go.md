# Pemisahan Backend Go Ã¢â‚¬â€ Stronex POS SaaS

> **Status**: Cut-over penuh selesai (2026-11-02): frontend Next.js kini murni (tanpa akses DB, tanpa route API Node), semua API milik Go; `bun run build` EXIT=0 (30 route), smoke_pos.ps1 via :3000 SEMUWA PASS, layanan dimatikan.
> **Tanggal dokumen**: 1 November 2026
> **Keputusan stack final**: **Gin + GORM + autentikasi JWT via cookie** (reset tiap pukul 00.00 WIB).

## 1. Konteks

Saat ini seluruh logika backend berjalan di dalam Next.js (App Router API Routes, Ã‚Â±30 endpoint di `src/app/api/**/route.ts`) sebagai satu proses Node.js dengan `drizzle-orm`, `mysql2`, `jsonwebtoken`, `bcryptjs`.

Rencana ini memisahkan backend ke layanan **Go** mandiri; frontend Next.js menjadi murni tampilan. Sebelum disederhanakan (ponytail), rancangan awal sempat mencantumkan `sqlx`+SQL eksplisit, `go-playground/validator`, alternatif Fiber/Echo, dan folder snapshot migrasi Ã¢â‚¬â€ **semua dipangkas**; alasan di Ã‚Â§2.

## 2. Stack Target (minimal, tanpa over-engineering)

| Komponen | Sekarang (Node.js) | Target (Go) | Alasan minim |
|---|---|---|---|
| Framework | Next.js Route Handlers | **Gin** (gofiber/echo tidak dipakai) | Sudah diputuskan owner; excess context tak dibutuhkan |
| ORM/Driver | `mysql2` + Drizzle | **GORM** (`gorm.io/gorm` + `gorm.io/driver/mysql`) Ã¢â‚¬â€ sudah menyertakan `go-sql-driver/mysql` | GORM cukup; satu layer saja, tanpa `sqlx` |
| Validasi | Zod | **Gin binding tag** (`binding:"required"` dll.) | Tag bawaan untuk form/query; pola sederhana cukup, tanpa lib tambahan |
| Auth | `jsonwebtoken` (JWT HS256) | `golang-jwt/jwt/v5` Ã¢â‚¬â€ **dikirim via cookie `HttpOnly`**, bukan header (detail Ã‚Â§4) | HS256 + secret sama, kompatibel dengan token lama |
| Hash password | `bcryptjs` | `golang.org/x/crypto/bcrypt` | Hash lama tetap valid tanpa reset |
| Database | MariaDB 10.11 `mediasoft_pos_online` | Tidak berubah | Satu DB, satu skema, migrasi tanpa pindah data |
| File upload | `upload_data/` + `/api/file/**` | Dilayani Go (serve + anti-traversal) | Tanpa CDN/storage pihak ketiga |

**Yang sengaja tak ditambahkan** (dan alasannya, one line masing-masing): server HTML template engine (frontend sudah Next.js), gRPC (REST cukup, satu frontend), Docker saat fase awal (Laragon + `go run`), logging lib (`slog` bawaan), cache Redis (MariaDB + query sederhana dulu).

Prinsip: **satu database, satu skema, satu hash password.**

## 3. Struktur Repo Target Ã¢â‚¬â€ TERWUJUD (rombakan 2026-11-01)

Root repo kini memisahkan tiga area:

```
Stronex_POS_SaaS/
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ website/                     # Next.js (frontend + API routes Node) Ã¢â‚¬â€ bun run dev
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ backend_go/                  # layanan Go Ã¢â‚¬â€ Ã¢Å“â€¦ Fase 0 & 1 selesai fungsi (2026-11-01)
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ cmd/server/main.go       # router, DSN, /healthz, graceful shutdown
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ internal/
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ handler/auth.go      # login/logout/me Ã¢â‚¬â€ kontrak respons identik Node
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ auth/                # HS256 sign/verify, cookie ms_session, 00.00 WIB,
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€š                        #   bcrypt + chain legacy (beruji), email check
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ repository/          # model GORM minimal (kolom dipakai saja)
Ã¢â€â€š   Ã¢â€â€š   Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ config/              # env DATABASE_URL (mysql:// Ã¢â€ â€™ DSN Go), JWT_SECRET
Ã¢â€â€š   Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ .env.example Ã‚Â· README.md
Ã¢â€â€š   Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ go.mod
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ android/                     # area anggota lain (README pointer, belum dikerjakan)
Ã¢â€Å“Ã¢â€â‚¬Ã¢â€â‚¬ db/ Ã‚Â· design-system/ Ã‚Â· plan.md Ã‚Â· progress.md Ã‚Â· backend-go.md Ã‚Â· android.md
Ã¢â€â€Ã¢â€â‚¬Ã¢â€â‚¬ website/src/drizzle/         # referensi skema (read-only sampai cut-over)
```

Status Fase: 0 âœ“ 1 âœ“ (login/logout/me + register) 2 âœ“ 3 âœ“ 4 âœ“ (laporan/platform/billing/file/cron/menu) 5 âœ“ (cut-over penuh: route API Node dihapus, frontend murni via BACKEND_URL).
Skema sesungguhnya: `website/src/drizzle/schema.ts`.

Layer `service/` sengaja belum dibuat: logika transaksi langsung di handler dulu; dipindah hanya saat handler mulai gemuk.

## 4. Auth: JWT di Cookie, Reset Pukul 00.00 WIB

- Login saat sukses menyetel cookie **`ms_session`** berisi JWT HS256 (nama sama dengan Node di `src/lib/auth.ts`).
  - `HttpOnly` (tak bisa dibaca JS), `SameSite=Lax`, `Secure` saat produksi (HTTPS), `Path=/`.
- **Kedaluwarsa = pukul 00.00 WIB hari berikutnya**: `MaxAge = detik sampai tengah malam WIB`. Mekanisme satu tiket saja Ã¢â‚¬â€ tanpa refresh token, tanpa tabel sesi server, tanpa cron pembatalan.
- Logika: ambil `time.Now()` di `Asia/Jakarta`, set `exp` ke tengah malam berikut; JWT `exp` dan cookie `MaxAge` pakai nilai yang sama. Dibungkus di satu fungsi, `internal/auth/session.go`.
- Pukul 00.00 semua cookie/token mati bersamaan; semua user re-login pagi. Inilah diminta owner ("setiap jam 00.00 reset") dan gratis: selisih waktu saja.
- Logout: hapus cookie + `Set-Cookie` MaxAge 0.
- Middleware `AuthRequired` baca cookie (bukan `Authorization` header).

## 5. Pemetaan Endpoint (Scope Ã‚Â±30 Route)

| Grup Endpoint Next.js | Handler Go | Status |
|---|---|---|
| `auth/(login|register|logout|me)` | `auth.go` + middleware cookie | Ã¢Å“â€¦ |
| `barang`, `kategori`, `satuan`, `supplier`, `grup`, `identitas`, `pengguna`, `hak-akses` | master data CRUD | Ã¢Å“â€¦ |
| `penjualan`, `pembelian`, `kasir/barang`, `penyetokkan`, `setting-harga` | transaksi | Ã¢Å“â€¦ |
| `laporan/[jenis]`, `laporan/histori-print` | laporan + pencatatan print | Ã¢Å“â€¦ |
| `platform/*` (toko, paket, invoice, rekening, log) | admin platform | Ã¢Å“â€¦ |
| `billing` | invoice toko | Ã¢Å“â€¦ |
| `file/[...path]`, `cron/kedaluwarsa`, `menu(/urutan)` | file server, cron, menu | Ã¢Å“â€¦ |

Kontrak respons **identik** dengan route Next.js sekarang (nama field, struktur error, status code) agar frontend tak berubah sembarangan; penyesuaian hanya pada cara kirim token (Ã‚Â§4).

### 5a. Protokol paginasi/pencarian server-side (paritas WAJIB Node & Go)

GET list di 13 endpoint (barang, supplier, kategori, satuan, pengguna, penjualan, pembelian, setting-harga, platform toko/invoice/rekening/paket/log) menerima `?page=1&limit=10&q=teks`:

- Respons paged: `{ ok, data: [...], total }` Ã¢â‚¬â€ `total` = jumlah baris hasil pencarian (bukan halaman).
- **Tanpa params Ã¢â€ â€™ perilaku lama**: list penuh tanpa kueri COUNT & tanpa field `total` (dropdown modal dll. tetap aman). Klien tanpa paging pada penjualan/pembelian/log tetap dapat `limit(200)` lama.
- `limit` default 10, maks 100; `q` trim, maks 100; LIKE escape `\ % _` (escape MySQL default backslash).
- Helper: Node `website/src/lib/list-server.ts` Ã¢â€¡â€ž Go `backend_go/internal/handler/paginasi.go` (unit test `paginasi_test.go`). Ubah berdua sekaligus bila protokol berubah.
- Drizzle reassign query wajib `$dynamic()` setelah `orderBy`; GORM pakai pola `qb := ...; if lp.Paged { qb = qb.Limit().Offset() }`.

## 6. Fase Pekerjaan

1. **Fase 0 Ã¢â‚¬â€ Fondasi Go**: scaffold `backend_go/`, DSN GORM ke `mediasoft_pos_online`, `GET /healthz`.
2. **Fase 1 Ã¢â‚¬â€ Auth**: login/register/logout/me + middleware cookie + reset 00.00 WIB (Ã‚Â§4). Uji: password lama bcrypt masuk, cookie kadaluarsa pas tengah malam.
3. **Fase 2 Ã¢â‚¬â€ Master data** (risiko rendah): barang, kategori, satuan, supplier, grup, identitas, pengguna, hak-akses. Diff respons Go vs Next.js per endpoint.
4. **Fase 3 Ã¢â‚¬â€ Transaksi**: penjualan, pembelian, kasir, penyetokkan, setting-harga. Uji rollback dengan data nyata (GORM `Transaction(...)`).
5. **Fase 4 Ã¢â‚¬â€ Sisanya**: laporan, platform/*, billing, file, cron kedaluwarsa.
6. **Fase 5 Ã¢â‚¬â€ Cut-over**: Next.js `rewrites` `/api/*` Ã¢â€ â€™ Go (lihat Ã‚Â§7); API routes Next.js nonaktif, `drizzle/` jadi artefak.

## 7. Sisi Website (Next.js) Ã¢â‚¬â€ sesuaikan seminimal mungkin

- **Auth memang sudah cookie sejak awal**: `ms_session` HttpOnly di `src/lib/auth.ts`; MD awal salah sangka (tiket via header). Yang ditambah (2026-11-01): helper `secondsUntilWibMidnight()` + `cookieSessionOptions()` Ã¢â‚¬â€ **exp JWT & cookie = pukul 00.00 WIB berikutnya** (Ã‚Â§4) dan `Secure` saat produksi; dipakai di login & register.
- **Proxy same-origin** (cut-over penuh 2026-11-02): `next.config.mjs`
  `rewrites` `/api/:path*` Ã¢â€ â€™ `BACKEND_URL` (env, sebelumnya `GO_API_TARGET`).
  Route API Node di `src/app/api/**` telah DIHAPUS Ã¢â‚¬â€ Next kini frontend murni
  tanpa akses database (DATABASE_URL/JWT_SECRET dsb. hanya di `backend_go/.env`);
  server components ambil data via `src/lib/backend.ts` (`envServer().BACKEND_URL`,
  cookie `ms_session` diteruskan). Endpoint pendamping: `/api/menu/sidebar`,
  `/api/dashboard/pos`, `/api/dashboard/platform`, `/api/paket` (publik pricing)
  dan `me` diperluas (toko + izin + langganan). Alat DB lokal (drizzle kit,
  seed) tetap membaca `backend_go/.env`.
- **Simplifikasi stack website** (dieksekusi 2026-11-01):

| Lib lama | Status | Pengganti termurah |
|---|---|---|
| `metismenujs` | Ã¢Å“â€¦ dihapus | Akordeon React state di `Sidebar.tsx` (kelas `mm-*` dan CSS lama tetap dipakai) |
| `animate.css` | Ã¢Å“â€¦ dihapus | Kelas `animate__*` yang dipakai diport ke `globals.css` (+ `prefers-reduced-motion`); komponen tak disentuh |
| `moment-timezone` | Ã¢ÂÂ¸ ditunda | Menyertai matinya API Routes Node saat cut-over Go (Ã‚Â§6) Ã¢â‚¬â€ menyepaknya dua kali = pekerjaan ganda |

  Dipertahankan (masih hemat dibuat sendiri): SweetAlert2, Flatpickr, CompressorJS, TanStack Table/Query, Recharts, qrcode, SortableJS.
- next-themes + Tailwind `dark:` bertahan apa adanya.

## 8. Risiko & Catatan

- **Jam reset memakai zona tetap** `Asia/Jakarta` (WIB tak punya DST): `TZ=Asia/Jakarta` di env servis Go; laporan terus memformat WIB seperti sekarang.
- **Sesi pendek**: user aktif larut malam bisa diminta login ulang beda hari Ã¢â‚¬â€ konsekuensi ketentuan reset. Form draft disimpan `sessionStorage` agar re-login tak kehilangan input.
- **chainLegacyHash** (MD5Ã¢â€ â€™SHA1Ã¢â€ â€™SHA256Ã¢â€ â€™SHA512Ã¢â€ â€™SHA1): lengkap via `crypto/*` standar.
- **Drizzle type-safety hilang** di Go: ganti dengan GORM model ketat + diff respons per endpoint (Fase 2Ã¢â‚¬â€œ4 wajib).
 - **Login dipisah (2026-11-02)**: /api/auth/login hanya akun TOKO; akun PLATFORM memakai endpoint rahasia /api/auth/login-pengelola (handler LoginPengelola) yang dipanggil dari halaman tersembunyi /masuk-pengelola (noindex, tidak dilink). Kredensial platform tidak lagi tampil di /login publik. Me/guard tidak berubah.
- **Push migrasi Drizzle bermasalah** (progress 0.10): skema SQL manual jadi sumber; `drizzle/` read-only setelah cut-over.
- **Dua proses di dev**: `go run ./cmd/server` + `bun run dev` berdampingan (Laragon).

## 9. Checklist Verifikasi

- [x] `/healthz` jawab OK dan konek MariaDB (db yang setara `DATABASE_URL` Node)
- [x] Login menyetel cookie `ms_session` (HttpOnly, SameSite=Lax)
- [x] Cookie/JWT mati tepat pukul 00.00 WIB (exp & MaxAge sama; diuji exp milenium + hitung tengah malam)
- [x] Password lama (bcrypt Node) tetap bisa login di Go (chain legacy MD5Ã¢â€ â€™SHA1Ã¢â€ â€™SHA256Ã¢â€ â€™SHA512Ã¢â€ â€™SHA1 dites)
- [x] Dynamic endpoints fase 2Ã¢â‚¬â€œ4 lolos smoke end-to-end (`backend_go/smoke_pos.ps1`, SEMUWA PASS di `:8080` dan via proxy `:3000`)
- [x] Rollback transaksi penjualan teruji (GORM `Transaction`)
- [x] File `upload_data/` aman dari path traversal (serve Go `/api/file/**`)
- [x] Cron kedaluwarsa langganan berjalan dari sisi Go (`x-cron-secret`)
- [x] Cut-over via rewrites: tak ada CORS error (cookie same-origin `:3000` Ã¢â€ â€™ Go)

Catatan paritas (khas):
- Register Go set hak akses default `tampil/simpan/ubah/hapus = "True"`; Node masih insert kolom `status` yang tak ada di tabel (kode Node akan 500 bila register dihancurkan di skema sekarang) Ã¢â‚¬â€ situs tulis Node perlu disinkronkan saat cut-over penuh.
- Bug lama Node dipertahankan demi paritas: PATCH kategori/satuan/supplier tidak mem-filter `id_toko`.
