# CARA PAKAI — Menjalankan & Membuka Web Stronex (Manual)

Panduan singkat untuk membuka aplikasi ini tanpa bantuan apapun.
Semuanya cukup dari folder project ini — tidak perlu buka XAMPP Control Panel.

---

## 0) Cara paling mudah (cukup dobel-klik)

- Dobel-klik **`BUKA-STRONEX.bat`** di folder project — **atau** shortcut
  **Stronex** yang sudah dipasang di **Desktop**.
- Semua layanan disiapkan otomatis (MySQL ikut), lalu **browser terbuka
  sendiri** ke halaman login Stronex. Selesai.

## 1) Menyalakan sistem (cara klasik via menu)

1. Buka folder project: `C:\Users\user\Documents\GitHub\Stronex_POS_SaaS`
2. **Dobel-klik file `run-system.bat`** → muncul jendela hitam dengan menu:
   ```
   1) Mulai semua    2) Hentikan semua    3) Refresh status ...
   ```
3. Ketik `1` lalu tekan **Enter**.
4. Tunggu sampai ketiganya `[AKTIF]` (biasanya < 15 detik), contohnya:
   ```
   [AKTIF] MYSQL   (DB)        :3306 listen
   [AKTIF] WEBSITE (Next.js)   :3014 listen
   [AKTIF] BACKEND  (Go)       :8081 listen
   ```
   - MySQL dan server lain dinyalakan otomatis — tidak perlu disiapkan manual.
   - Jendela hitam jangan ditutup biar menunya tetap siap (menutupnya TIDAK
     mematikan aplikasi, tapi sulit kalau perlu matikan lagi segera).

> Di server Linux ini layanan dikelola systemd: `sudo systemctl restart stronex-backend stronex-frontend`,
> cek `systemctl status ...`, log `journalctl -u ...`. Port mengikuti ENV:
> `backend_go/.env` (`PORT=8081`) dan `website/.env.local` (`PORT=3014`,
> `BACKEND_URL="http://127.0.0.1:8081"`).

## 2) Membuka aplikasi di browser

Di layar kecil (ponsel), sidebar POS dan platform bisa dibuka/ditutup dengan geser: tarik dari tepi kiri layar ke kanan untuk membuka drawer, lalu tarik drawer atau overlay gelap ke kiri untuk menutup. Tombol hamburger, Escape, dan klik di luar drawer tetap bekerja seperti biasa.


| Tujuan | Alamat | Akun |
|---|---|---|
| **POS toko (utama)** | <http://localhost:3014/login> | `owner@toko-demo.test` (Toko Demo Stronex, grup Developer) — password `bb563e1963b42b0169dd26332d479fbb` |
| Register toko baru | <http://localhost:3014/register> | tidak butuh akun untuk membukanya; isi nama toko + email owner (baru) + password (trial 14 hari) — hasilnya langsung jadi akun pemilik toko |
| Panel pengelola (platform) | <http://localhost:3014/masuk-pengelola> | `superadmin@stronex.test` — password `e6a406efac6193d3d2b0b5060728c7a3` |
| Halaman publik | <http://localhost:3014> | — |

> Catatan: buka **:3014** di browser. Port :8081 (Go) dan :3306 (MySQL)
> tidak perlu dibuka manual — cukup dipastikan dinyalakan lewat menu/systemd.
> Password juga tersimpan di `backend_go/.env` (`SEED_SUPERADMIN_PASSWORD`,
> `SEED_DEMO_PASSWORD`; file gitignored, chmod 600).

## 3) Melihat status / mematikan

Dari jendela `run-system.bat` (dobel-klik lagi kalau tertutup):

- `3` + Enter = refresh status (paling sering dipakai setelah mengetik `1`)
- `2` + Enter = hentikan Website + Backend. **MySQL sengaja dibiarkan nyala**
  (data aman). Browser yang masih terbuka tinggal diperbarui setelah sistem
  dinyalakan lagi — tidak perlu apapun untuk berhenti memakai halaman web.

Alternatif lewat PowerShell (hasilnya sama):

```powershell
cd C:\Users\user\Documents\GitHub\Stronex_POS_SaaS
powershell -NoProfile -ExecutionPolicy Bypass -File .\run-system.ps1 start   # nyalakan semua (MySQL ikut)
powershell -NoProfile -ExecutionPolicy Bypass -File .\run-system.ps1 status  # lihat siapa yang hidup
powershell -NoProfile -ExecutionPolicy Bypass -File .\run-system.ps1 stop    # matikan web+go
```

## 4) Masalah yang sering muncul

| Tanda | Penyebab & Solusi |
|---|---|
| Browser "tidak bisa dijangkau" / situs tak bisa diakses | Web belum `[AKTIF] :3014 listen`. Cek `systemctl status stronex-frontend` (atau buka lagi `run-system.bat` → `3` cek status → jika masih MATI ketik `1`) |
| Kolom `WEBSITE [MATI] :3014 TERISI proses lain` | Ada aplikasi lain memakai port 3014. Jalankan ulang PC, atau tutup aplikasi yang tidak berkaitan / ubah `PORT` di `website/.env.local` lalu build+restart |
| `BACKEND [MATI]` tapi web UI muncul "Gagal menyimpan" / proxy 502 | Backend Go belum siap — ketik `1` ulang di menu; cek log `.run\go.log(.err)` |
| MySQL `MYSQL [MATI]` + pesan PERINGATAN tidak listen | MySQL XAMPP gagal nyala otomatis. Buka XAMPP Control Panel → `Start` MySQL. Kalau tetap gagal, cek error log `C:\xampp\mysql\data\*.err` |
| Login "Email atau password salah!" | Periksa email/password dan halaman login. Toko: `owner@toko-demo.test` di `/login` (password `bb563e1963b42b0169dd26332d479fbb`); platform: `superadmin@stronex.test` di `/masuk-pengelola` (password `e6a406efac6193d3d2b0b5060728c7a3`). Pastikan `ALLOWED_ORIGINS` memuat origin frontend dan `BACKEND_URL` di `website/.env.local` menunjuk port backend yang benar |
| Banner "Langganan kedaluwarsa…", transaksi ditolak | Fitur pengaman: masa aktif toko habis. Perpanjang di menu Billing (atau ketik SQL update tanggal berakhir untuk lokal testing) |
| Data rusak ingin bersih | Import ulang: `C:\xampp\mysql\bin\mysql.exe -uroot stronex_pos_online < db\stronex_pos_online.sql` lalu (opsional) `cd website; bun run db:seed` |

Log lengkap berbasis file: `.run\web.log`, `.run\web.log.err`, `.run\go.log`,
`.run\go.log.err`.

---

* dibuat otomatis — detail teknis lengkap di README.md (section "Menjalankan cepat (dev)").
