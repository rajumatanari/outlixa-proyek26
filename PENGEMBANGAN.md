# Pengembangan Selanjutnya (Stronex POS SaaS)

Daftar tugas lanjutan. Centang bila selesai. Urutan saran: keamanan UX → pengguna → mobile sidebar.

## 1. Intip password (show/hide) pada login
- [x] `/login` (publik): input password dengan tombol toggle "intip" (eye/eye-slash) di kanan field.
- [x] `/masuk-pengelola` (rahasia): toggle yang sama.
- [x] Reuse komponen kecil `PasswordInput` (atau tambah prop `peek` ke `TextInput`) agar konsisten.
- [x] Pastikan `autoComplete="current-password"` tetap; jangan bocorkan nilai.

## 2. Rute dashboard user (POS) — pastikan semua halaman + CRUD berfungsi
Verifikasi tiap rute di bawah punya halaman, guard izin, dan CRUD lewat proxy Go:
- [x] `/pos/dashboard` — widget + tren (sudah).
- [x] `/pos/barang`, `/pos/kategori`, `/pos/satuan`, `/pos/supplier` — CRUD + foto (kompresi client via compressorjs).
- [x] `/pos/pembelian`, `/pos/penjualan` (kasir), `/pos/penyetokkan`, `/pos/setting-harga`.
- [x] `/pos/laporan/penjualan`, `/pos/laporan/pembelian` — filter, grafik, cetak PDF.
- [x] `/pos/identitas`, `/pos/menu`, `/pos/hak-akses`, `/pos/billing`.
- [x] `/pos/pengguna` — lihat item 3–5.
- [x] Smoke: `smoke_pos.ps1` via proxy Next (`:3014` lokal) SEMUWA PASS setelah perubahan.

## 3. `/pos/pengguna` — intip password + ulangi password
- [x] Field password baru dengan toggle intip.
- [x] Field "Ulangi password" (konfirmasi) wajib sama; validasi client + server (Go).
- [x] Tampilkan strength/hint minimal (opsional).

## 4. `/pos/pengguna` — ubah password dipisah (modal tersendiri)
- [x] Jangan gabungkan ubah password dengan form ubah data pengguna.
- [x] Modal khusus "Ubah Password" (password baru + ulangi) dengan tombol simpan terpisah.
- [x] Endpoint Go terpisah bila perlu (mis. `PATCH /api/pengguna/password`) atau pakai field opsional; jangan kirim password kosong saat edit data.

## 5. `/pos/pengguna` — data terlihat + konsep akun induk/anak
- [x] Tabel daftar pengguna tampil (saat ini tidak terlihat) — cek query/pagination/izin `tampil`.
- [x] Akun **induk** = pemilik toko (registrant, grup Developer/owner). Akun **anak** = anggota (grup KASIR/OP/admin).
- [x] Akun induk **tidak bisa dihapus** oleh akun induk sendiri; hanya pengelola (platform) yang boleh menghapus.
- [x] Akun anak/anggota bisa dihapus oleh akun induk.
- [x] Go: guard hapus pengguna — tolak jika target adalah owner/induk dan requester bukan PLATFORM; izinkan hapus anak oleh induk toko yang sama.
- [x] UI: tombol hapus dinonaktifkan/sembunyi untuk akun induk pada akun induk; tampil untuk anak.

## 6. Sidebar pengguna (POS) — slide mobile seperti pengelola
- [x] Sidebar POS dibuat slide-in pada mobile (selalu mounted, transform transisi) seperti platform.
- [x] Hamburger tetap (fixed kiri) + overlay + tutup (Esc/klik overlay).
- [x] Auto-tutup saat pindah halaman.
- [x] Desktop (lg+) tetap statis terbuka (konten digeser).

## Drawer mobile & list view tabel (Desember 2026)

- Sidebar POS & platform pakai hook `useDrawerGeser` (`website/src/hooks/useDrawerGeser.ts`): tarik dari tepi kiri untuk membuka, tarik drawer atau overlay ke kiri untuk menutup, posisi drawer mengikuti jari selama drag, ambang kecepatan/posisi saat dilepas, gerakan vertikal tidak mengganggu scroll, klik sisa drag diblokir, `touch-pan-y`, tombol/Escape/inert tetap bekerja.
- `DataTable` (`website/src/components/ui/DataTable.tsx`) menampilkan list-kartu di bawah breakpoint `lg` dari kolom dan sel yang sama: kolom nomor `#` tidak ditampilkan, kolom header kosong non-aksi menjadi media utama, kolom aksi `id: "aksi"` menjadi footer tombol; desktop `lg+` tetap tabel dengan sort/filter/pagination.
- Tabel custom di beberapa manager (pengguna toko, billing, penyetokkan, laporan transaksi, hak akses dua tabel, item pembelian, transaksi terbaru dashboard) memakai listview mobile masing-masing; tabel desktop dibungkus `hidden lg:block`. Tabel cetak PDF (`CetakLaporan.tsx`) tidak diubah.

## Catatan arsitektur
- Kompresi gambar **client-side via compressorjs** (sudah ada dep); jangan pakai sharp/server-side.
- Frontend murni (tanpa akses DB); semua data via `BACKEND_URL`.
- Login pengelola rahasia: `/masuk-pengelola` (noindex, tidak dilink).