# Rencana Laporan Keuangan UMKM Stronex

**Status:** Dokumentasi rencana; belum ada perubahan implementasi.

## Tujuan

Menyediakan laporan yang membantu pemilik toko memahami laba, beban, arus kas, dan nilai persediaan tanpa menyamakan pembelian stok dengan beban usaha. Pekerjaan dibagi menurut dampak dan kebutuhan perubahan data.

## Kondisi saat ini

- Laporan penjualan dan pembelian sudah menyediakan ringkasan waktu, tren 12 bulan, daftar transaksi, serta cetak PDF dengan QR dan pencatatan histori print.
- Detail penjualan memiliki kolom `harga_modal`, tetapi jalur Go yang membuat penjualan saat ini mengisinya dengan `0`. Jadi snapshot belum dapat dianggap tersedia untuk transaksi baru melalui jalur tersebut.
- Penjualan menyimpan `jenis_pembayaran`; pembelian belum menyimpan metode pembayaran.
- API daftar laporan membatasi hasil ke 300 transaksi. Saat ini PDF menjumlahkan daftar yang diterima, sehingga total cetak dapat lebih kecil daripada total periode.
- Belum ada pencatatan biaya operasional, rekonsiliasi saldo kas, atau bon/piutang/hutang.

## Prinsip perhitungan

- **Penjualan setelah diskon** mengikuti nilai transaksi (`sub_total`) pada periode. Ini belum mengurangi retur karena retur belum dicatat.
- **HPP** dihitung dari snapshot harga modal di detail: `SUM(qty * harga_modal)` untuk detail penjualan pada periode dan toko yang sama, setelah jalur simpan penjualan mengisi snapshot dengan benar.
- **Laba kotor** = penjualan setelah diskon − HPP.
- **Laba bersih** baru dapat ditampilkan setelah biaya operasional dicatat: laba kotor - total biaya operasional.
- Pembelian barang dagang menambah persediaan dan tidak dikurangkan langsung sebagai beban laba rugi. Pembelian dapat menjadi arus kas keluar ketika laporan arus kas ditambahkan.
- Nilai persediaan fase 1 adalah estimasi `stok * harga_modal` saat ini. Angka ini bukan mutasi persediaan historis dan perlu diberi label yang jelas.
- Semua query keuangan wajib dibatasi dengan `id_toko`; rentang tanggal memakai batas awal dan akhir hari WIB seperti laporan yang ada.

## Tahapan

### Fase 1 — Laba kotor dan nilai persediaan

Tidak menambah tabel. Langkah pertama adalah memperbaiki pencatatan snapshot pada penjualan baru.

- Tambah `GET /api/laporan/laba-rugi?dari=&sampai=` dengan total penjualan bersih, HPP, laba kotor, serta rincian agregat yang dibutuhkan halaman.
- Saat membuat detail penjualan, simpan harga modal aktif per barang ke `stronex_penjualan_detail.harga_modal`; jangan isi `0`.
- Hitung HPP dari `stronex_penjualan_detail.harga_modal` dan `qty`, bergabung dengan transaksi penjualan untuk filter tanggal dan tenant.
- Jangan mengganti snapshot lama yang bernilai `0` dengan harga modal saat ini. Tandai hasil periode dengan data HPP yang belum lengkap sampai kebijakan pemulihan transaksi historis ditetapkan.
- Tambah halaman `/pos/laporan/laba-rugi` dan menu/hak akses `nav_laporan_laba_rugi` pada daftar menu, seed, dan pemeriksaan izin backend.
- Tampilkan angka laba kotor dengan definisi dan periode yang terlihat.
- Opsional dalam fase ini: tampilkan estimasi nilai persediaan `stok * harga_modal`, terpisah dari laba rugi.
- Perbaiki cetak laporan transaksi: backend mengembalikan total dan jumlah transaksi periode hasil agregasi SQL; PDF memakai angka tersebut, bukan penjumlahan daftar terbatas. Daftar detail tetap maksimal 300 baris dan harus menyatakan batas tersebut bila periode memiliki lebih banyak transaksi.

### Fase 2 — Biaya operasional dan laba bersih

Menambah satu tabel baru dan satu halaman CRUD.

- Tambah `stronex_pengeluaran`, minimal berisi tenant (`id_toko`), tanggal, kategori (`sewa`, `listrik`, `gaji`, `transport`, `lainnya`), nominal, keterangan, dan metode bayar.
- Sediakan CRUD sederhana dengan validasi nominal/tanggal serta pembatasan data per toko dan hak akses.
- Tambahkan total biaya operasional pada laporan periode.
- Hitung **laba bersih = laba kotor - biaya operasional**. Sebelum fase ini tersedia, halaman hanya boleh menyebut laba kotor.

### Fase 3 — Arus kas

- Sediakan ringkasan kas masuk dan kas keluar per periode.
- Kelompokkan transaksi berdasarkan metode bayar bila metode tersebut memang tersimpan.
- Gunakan metode bayar penjualan dan pengeluaran fase 2 yang tersedia. Pembelian belum memiliki metode bayar, jadi arus keluar pembelian tidak dapat dikelompokkan per metode sampai data itu dicatat.
- Rekonsiliasi ganti shift (kas awal, tunai masuk/keluar, setoran, dan kas akhir) merupakan tambahan opsional setelah kebutuhan dan alur pencatatan ditetapkan.

### Fase 4 — Fitur lanjutan, bila dibutuhkan

- Piutang/hutang untuk transaksi bon.
- Retur penjualan dan perlakuan pajak.
- Neraca sederhana untuk kebutuhan target seperti pengajuan KUR/kredit, setelah perlakuan saldo kas, persediaan, dan hutang ditentukan.

## Kriteria selesai

- HPP memakai snapshot modal per baris penjualan, bukan modal barang saat ini.
- Perhitungan terikat pada tenant dan periode yang diminta.
- Total periode pada PDF berasal dari agregasi SQL dan tidak berubah karena batas 300 baris detail.
- Laba bersih hanya muncul bila biaya operasional tersedia; nilai persediaan dan laba kotor diberi label yang tidak menyamakan pembelian stok dengan beban.
- Menu baru mengikuti mekanisme seed dan izin menu yang sudah dipakai aplikasi.

## Area implementasi yang teridentifikasi

- Backend Go: `backend_go/internal/handler/transaksi.go` untuk menyimpan snapshot modal, `backend_go/internal/handler/laporan.go`, model repository bila tabel baru ditambahkan, dan rute di `backend_go/cmd/server/main.go`.
- Frontend: `website/src/app/(pos)/pos/laporan/`, komponen laporan di `website/src/components/pos/laporan/`, definisi menu dan seed di `website/src/lib/constants/menu.ts` serta `website/src/drizzle/seed.ts`.
- Cetak transaksi: ringkasan SQL perlu dipakai oleh `website/src/components/pos/laporan/LaporanTransaksi.tsx` dan data cetak terkait.

