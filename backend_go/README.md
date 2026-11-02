# Backend Go — Outlixa POS SaaS

Layanan API **Gin + GORM**. Rancangan lengkap: `../backend-go.md`.

## Menjalankan (dev)

1. Salin `.env.example` → `.env` (backend ini baca env, tidak memakai dotenv lib).
2. `go run ./cmd/server` → default `http://127.0.0.1:8080`.
3. Website proxy: isi `GO_API_TARGET="http://127.0.0.1:8080"` di `website/.env.development`, lalu `bun run dev` dari `website/`.

## Dogsudah: Fase 0–1 (per backend-go.md)

- `GET /healthz` — cek DB.
- `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` — kontrak respons identik dengan API Routes Next.js, cookie `ms_session` HttpOnly, exp = pukul 00.00 WIB berikutnya.
