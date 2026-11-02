# Pengembangan Selanjutnya (Outlixa POS SaaS)

Daftar tugas lanjutan. Centang bila selesai. Urutan saran: keamanan UX → pengguna → mobile sidebar.

## 1. Intip password (show/hide) pada login
- [ ] `/login` (publik): input password dengan tombol toggle "intip" (eye/eye-slash) di kanan field.
- [ ] `/masuk-pengelola` (rahasia): toggle yang sama.
- [ ] Reuse komponen kecil `PasswordInput` (atau tambah prop `peek` ke `TextInput`) agar konsisten.
- [ ] Pastikan `autoComplete="current-password"` tetap; jangan bocorkan nilai.

## 2. Rute dashboard user (POS) — pastikan semua halaman + CRUD berfungsi
Verifikasi tiap rute di bawah punya halaman, guard izin, dan CRUD lewat proxy Go:
- [ ] `/pos/dashboard` — widget + tren (sudah).
- [ ] `/pos/barang`, `/pos/kategori`, `/pos/satuan`, `/pos/supplier` — CRUD + foto (kompresi client via compressorjs).
- [ ] `/pos/pembelian`, `/pos/penjualan` (kasir), `/pos/penyetokkan`, `/pos/setting-harga`.
- [ ] `/pos/laporan/penjualan`, `/pos/laporan/pembelian` — filter, grafik, cetak PDF.
- [ ] `/pos/identitas`, `/pos/menu`, `/pos/hak-akses`, `/pos/billing`.
- [ ] `/pos/pengguna` — lihat item 3–5.
- [ ] Smoke: `smoke_pos.ps1` via `:3000` SEMUWA PASS setelah perubahan.

## 3. `/pos/pengguna` — intip password + ulangi password
- [ ] Field password baru dengan toggle intip.
- [ ] Field "Ulangi password" (konfirmasi) wajib sama; validasi client + server (Go).
- [ ] Tampilkan strength/hint minimal (opsional).

## 4. `/pos/pengguna` — ubah password dipisah (modal tersendiri)
- [ ] Jangan gabungkan ubah password dengan form ubah data pengguna.
- [ ] Modal khusus "Ubah Password" (password baru + ulangi) dengan tombol simpan terpisah.
- [ ] Endpoint Go terpisah bila perlu (mis. `PATCH /api/pengguna/password`) atau pakai field opsional; jangan kirim password kosong saat edit data.

## 5. `/pos/pengguna` — data terlihat + konsep akun induk/anak
- [ ] Tabel daftar pengguna tampil (saat ini tidak terlihat) — cek query/pagination/izin `tampil`.
- [ ] Akun **induk** = pemilik toko (registrant, grup Developer/owner). Akun **anak** = anggota (grup KASIR/OP/admin).
- [ ] Akun induk **tidak bisa dihapus** oleh akun induk sendiri; hanya pengelola (platform) yang boleh menghapus.
- [ ] Akun anak/anggota bisa dihapus oleh akun induk.
- [ ] Go: guard hapus pengguna — tolak jika target adalah owner/induk dan requester bukan PLATFORM; izinkan hapus anak oleh induk toko yang sama.
- [ ] UI: tombol hapus dinonaktifkan/sembunyi untuk akun induk pada akun induk; tampil untuk anak.

## 6. Sidebar pengguna (POS) — slide mobile seperti pengelola
- [ ] Sidebar POS dibuat slide-in pada mobile (selalu mounted, transform transisi) seperti platform.
- [ ] Hamburger tetap (fixed kiri) + overlay + tutup (Esc/klik overlay).
- [ ] Auto-tutup saat pindah halaman.
- [ ] Desktop (lg+) tetap statis terbuka (konten digeser).

## Catatan arsitektur
- Kompresi gambar **client-side via compressorjs** (sudah ada dep); jangan pakai sharp/server-side.
- Frontend murni (tanpa akses DB); semua data via `BACKEND_URL`.
- Login pengelola rahasia: `/masuk-pengelola` (noindex, tidak dilink).