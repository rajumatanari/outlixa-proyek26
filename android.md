# Versi Android — Outlixa POS SaaS

> **Status**: Rencana (belum dieksekusi).
> **Tanggal dokumen**: 1 November 2026
> **Hasil tinjauan ponytail**: mulai dari PWA saja; Capacitor dibangun **hanya** jika nyata butuh Play Store / fitur native. Rancangan awal yang memuat 6 fase (push, printer Bluetooth, mode offline) disederhanakan — yang tidak diminta tidak dibikin.

## 1. Tujuan

Kasir/staf toko bisa memakai Outlixa dari HP/tablet Android, data tetap ke backend yang sama (API Next.js sekarang, atau Go bila `backend-go.md` dieksekusi).

Tidak dibuat: rewrite React Native/Flutter/native (seluruh frontend web sudah jadi — biaya besar tanpa tambahan nilai).

## 2. Kondisi Saat Ini

- `src/app/manifest.ts` sudah ada; icon terpasang (progress 7.10). Basis PWA tinggal dilengkapi.
- Belum ada: Capacitor, folder `android/`, ikon PNG 192/512, mode offline.

## 3. Pendekatan Bertingkat

| Tingkat | Apa | Waktu |
|---|---|---|
| 1. **PWA penuh** | Lengkapi manifest + tema supaya installable dari Chrome Android (icon homescreen, fullscreen) | Fase tunggal, kerjakan itu saja dulu |
| 2. **Capacitor** (opsional, hanya bila diminta) | Bungkus web app jadi APK/AAB via WebView | Tunda sampai ada kebutuhan nyata (Play Store, kamera, push) |

PWA sudah menjawab tujuan dasar (pakai dari Android). PWA tanpa biaya build, tanpa skill Android Studio, dan sama-sama dapat autentikasi cookie (§5).

## 4. Fase 1 — PWA (satu-satunya yang dieksekusi sekarang)

1. Lengkapi `src/app/manifest.ts`: `name`, `short_name`, `display: "standalone"`, `background_color`, `theme-color`, icon 192/512 PNG + variant maskable.
2. Tambah icon PNG (generate dari `icon.svg` yang sudah ada) — tanpa lib baru, satu kali.
3. Uji: Lighthouse PWA pass + tombol "Install app" muncul di Chrome Android + tampil fullscreen + tema terang/gelap benar.

## 5. Sisi Auth Dari backend-go.md

- PWA/WebView memakai mekanisme cookie yang sama: `outlixa_session` HttpOnly.
- Konsekuensi cookie reset pukul 00.00 WIB (`backend-go.md` §4): sesi mati tengah malam di perangkat Android juga — pagi buta cukup login ulang. Tanpa pekerjaan tambahan di sisi Android.

## 6. Yang Sengaja Ditunda (satu baris masing-masing)

- **Capacitor + Play Store**: tunggu permintaan rilis store; PWA sudah bisa dipasang toko.
- **Pindai barcode kamera**: input kamera HTML di halaman Kasir sudah cukup untuk mulai; plugin native (`@capacitor-community/barcode-scanner`) menunggu Capacitor.
- **Push notification**: email/invoice sudah bisa dilihat di dashboard; push ditunda.
- **Printer termal Bluetooth**: paling tidak pasti di WebView; fallback cetak PDF/dialog browser cukup; tulis permintaan eksplisit dulu.
- **Mode offline kasir (IndexedDB + sinkron)**: over-build terbesar bila dibuat sekarang — dulu direncanakan sebagai fase penuh; sekarang ditunda sampai owner bilang jaringan toko benar-benar sering mati.

## 7. Jika Nanti Capacitor Dieksekusi Ringkasan Minimum

Folder `android/` sudah disiapkan di root (README pointer, untuk tim); projek Capacitor nanti dibangun di situ. PWA update di sisi `website/`.

```
bunx cap add android      # scaffold android/
bun run build
bunx cap sync android
bunx cap open android     # Android Studio → build APK/AAB
```

- `capacitor.config.ts`: `appId com.outlixa.pos`; HTTPS ke server produksi wajib.
- Minimum SDK ≥ 24 (Android 7).
- Detail signing/Play Store diputuskan saat itu, bukan sekarang.

## 8. Checklist Verifikasi (Fase 1 PWA)

- [ ] Lighthouse PWA: installable, icon maskable, theme-color
- [ ] Icon 192/512 PNG tersedia (bukan hanya SVG)
- [ ] "Install app" muncul di Chrome Android; jendela standalone tampil
- [ ] Tema terang/gelap konsisten di jendela ter-install
- [ ] Login + transaksi kasir penuh dari perangkat Android nyata (sesi cookie, mati 00.00 WIB sesuai backend)
