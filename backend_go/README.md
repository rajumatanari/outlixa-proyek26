# Backend Go — Stronex POS SaaS

Layanan API **Gin + GORM**. Rancangan lengkap: `../backend-go.md`.

## Menjalankan

1. Salin `.env.example` -> `.env` (gitignored, `chmod 600`). Backend membaca
   environment dari file ini lewat systemd `EnvironmentFile` / `run-system`;
   aplikasi tidak memuat dotenv sendiri. Semua nilai sensitif hanya di `.env`:
   - `DATABASE_URL` — user MariaDB dengan hak minimum.
   - `JWT_SECRET`, `CRON_SECRET` — acak minimal 32 karakter (nilai contoh/kosong ditolak saat start).
   - `ALLOWED_ORIGINS` — origin frontend yang boleh request mutasi (CSRF guard),
     lokal: `http://localhost:3014,http://127.0.0.1:3014`.
   - `COOKIE_SECURE=false` hanya untuk HTTP lokal; `TRUSTED_PROXIES` default loopback.
   - `PORT` (lokal `8081`), `UPLOAD_PATH`, `MAX_UPLOAD_SIZE`, `TRIAL_DAYS`.
   - `SEED_SUPERADMIN_EMAIL/PASSWORD` dan `SEED_DEMO_EMAIL/PASSWORD` untuk `bun run db:seed`.
2. Jalankan: `go run ./cmd/server` atau lewat systemd
   `sudo systemctl restart stronex-backend` (lokal `http://127.0.0.1:8081`).
3. Website proxy: isi `BACKEND_URL="http://127.0.0.1:8081"` (samakan dengan `PORT`
   backend) dan `PORT=3014` di `website/.env.local`, lalu build ulang + restart:
   `cd website && bun run build && sudo systemctl restart stronex-frontend`.
   Rewrite `/api/*` dibaca saat build, jadi wajib build ulang setiap ganti `BACKEND_URL`.

## Endpoint inti

- `GET /healthz` — cek koneksi DB.
- `POST /api/auth/login` — login akun toko (publik).
- `POST /api/auth/login-pengelola` — login akun platform (halaman `/masuk-pengelola`).
- `POST /api/auth/register`, `POST /api/auth/logout`, `GET /api/auth/me`.
- Cookie `ms_session` HttpOnly, exp pukul 00.00 WIB berikutnya.

## Akun lokal

Lihat root `README.md` bagian "Akun Login". Password juga tersimpan di `.env`
(`SEED_SUPERADMIN_PASSWORD`, `SEED_DEMO_PASSWORD`).
