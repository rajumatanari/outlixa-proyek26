# CARA PAKAI — Menjalankan & Membuka Web Outlixa (Manual)

Panduan singkat untuk membuka aplikasi ini tanpa bantuan apapun.
Semuanya cukup dari folder project ini — tidak perlu buka XAMPP Control Panel.

---

## 0) Cara paling mudah (cukup dobel-klik)

- Dobel-klik **`BUKA-OUTLIXA.bat`** di folder project — **atau** shortcut
  **Outlixa** yang sudah dipasang di **Desktop**.
- Semua layanan disiapkan otomatis (MySQL ikut), lalu **browser terbuka
  sendiri** ke halaman login Outlixa. Selesai.

## 1) Menyalakan sistem (cara klasik via menu)

1. Buka folder project: `C:\Users\user\Documents\GitHub\Outlixa_POS_SaaS`
2. **Dobel-klik file `run-system.bat`** → muncul jendela hitam dengan menu:
   ```
   1) Mulai semua    2) Hentikan semua    3) Refresh status ...
   ```
3. Ketik `1` lalu tekan **Enter**.
4. Tunggu sampai ketiganya `[AKTIF]` (biasanya < 15 detik), contohnya:
   ```
   [AKTIF] MYSQL   (DB)        :3306 listen
   [AKTIF] WEBSITE (Next.js)   :3000 listen
   [AKTIF] BACKEND  (Go)       :8080 listen
   ```
   - MySQL dan server lain dinyalakan otomatis — tidak perlu disiapkan manual.
   - Jendela hitam jangan ditutup biar menunya tetap siap (menutupnya TIDAK
     mematikan aplikasi, tapi sulit kalau perlu matikan lagi segera).

## 2) Membuka aplikasi di browser

| Tujuan | Alamat | Akun |
|---|---|---|
| **POS toko (utama)** | <http://localhost:3000/login> | 7 akun siap pakai — password semuanya `password123`: `owner@toko-demo.test` (Toko Demo, Developer), `sari@toko-demo.test` (Toko Demo, KASIR), `kasir1@toko-demo.test` (Toko Demo, Kasir), `kasir2@toko-demo.test` (Toko Demo, Kasir), `uji@rikotest.com` (Toko Uji Coba Riko), `riko@outlixa.test` (Toko Riko Baru), `toko@baru.test` (Toko Baru) |
| Register toko baru | <http://localhost:3000/register> | tidak butuh akun untuk membukanya; isi nama toko + email owner (baru) + password (trial 14 hari) — hasilnya langsung jadi akun pemilik toko. Contoh nyata hasilnya: `toko@baru.test` (Toko Baru) & `riko@outlixa.test` (Toko Riko Baru) |
| Panel pengelola (platform) | <http://localhost:3000/masuk-pengelola> | `superadmin@outlixa.test` / `superadmin123` |
| Halaman publik | <http://localhost:3000> | — |

> Catatan: cukup buat **:3000** di browser. Port :8080 (Go) dan :3306 (MySQL)
> tidak perlu dibuka manual — cukup dipastikan dinyalakan lewat menu.

## 3) Melihat status / mematikan

Dari jendela `run-system.bat` (dobel-klik lagi kalau tertutup):

- `3` + Enter = refresh status (paling sering dipakai setelah mengetik `1`)
- `2` + Enter = hentikan Website + Backend. **MySQL sengaja dibiarkan nyala**
  (data aman). Browser yang masih terbuka tinggal diperbarui setelah sistem
  dinyalakan lagi — tidak perlu apapun untuk berhenti memakai halaman web.

Alternatif lewat PowerShell (hasilnya sama):

```powershell
cd C:\Users\user\Documents\GitHub\Outlixa_POS_SaaS
powershell -NoProfile -ExecutionPolicy Bypass -File .\run-system.ps1 start   # nyalakan semua (MySQL ikut)
powershell -NoProfile -ExecutionPolicy Bypass -File .\run-system.ps1 status  # lihat siapa yang hidup
powershell -NoProfile -ExecutionPolicy Bypass -File .\run-system.ps1 stop    # matikan web+go
```

## 4) Masalah yang sering muncul

| Tanda | Penyebab & Solusi |
|---|---|
| Browser "tidak bisa dijangkau" / situs tak bisa diakses | Web belum `[AKTIF] :3000 listen`. Buka lagi `run-system.bat` → `3` cek status → jika masih MATI ketik `1` |
| Kolom `WEBSITE [MATI] :3000 TERISI proses lain` | Ada aplikasi lain memakai port 3000. Jalankan ulang PC, atau tutup aplikasi yang tidak berkaitan tersebut |
| `BACKEND [MATI]` tapi web UI muncul "Gagal menyimpan" / proxy 502 | Backend Go belum siap — ketik `1` ulang di menu; cek log `.run\go.log(.err)` |
| MySQL `MYSQL [MATI]` + pesan PERINGATAN tidak listen | MySQL XAMPP gagal nyala otomatis. Buka XAMPP Control Panel → `Start` MySQL. Kalau tetap gagal, cek error log `C:\xampp\mysql\data\*.err` |
| Login "Email atau password salah!" | Password emang beda. Akun demo: `owner@toko-demo.test`/`password123` |
| Banner "Langganan kedaluwarsa…", transaksi ditolak | Fitur pengaman: masa aktif toko habis. Perpanjang di menu Billing (atau ketik SQL update tanggal berakhir untuk lokal testing) |
| Data rusak ingin bersih | Import ulang: `C:\xampp\mysql\bin\mysql.exe -uroot outlixa_pos_online < db\outlixa_pos_online.sql` lalu (opsional) `cd website; bun run db:seed` |

Log lengkap berbasis file: `.run\web.log`, `.run\web.log.err`, `.run\go.log`,
`.run\go.log.err`.

---

* dibuat otomatis — detail teknis lengkap di README.md (section "Menjalankan cepat (dev)").
