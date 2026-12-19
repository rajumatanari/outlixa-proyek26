/** 20 kode menu hak akses — dipertahankan dari sistem lama (plan.md §2.2) */
export const MENU_CODES = [
  "nav_dashboard",
  "nav_barang",
  "nav_kategori_barang",
  "nav_satuan",
  "nav_supplier",
  "nav_identitas",
  "nav_profile",
  "nav_pengguna",
  "nav_hak_akses",
  "nav_setting_harga",
  "nav_penjualan",
  "nav_pembelian",
  "nav_hapus_penjualan",
  "nav_hapus_pembelian",
  "nav_laporan_pembelian",
  "nav_laporan_penjualan",
  "nav_laporan_laba_rugi",
  "nav_pengeluaran",
  "nav_import_db",
  "nav_reset_data",
  "nav_export_db",
  "nav_logout",
] as const;

export type MenuCode = (typeof MENU_CODES)[number];

export interface MenuItem {
  code: MenuCode;
  label: string;
  href: string | null;
  icon: string;
}

/** Kode menu lama dipertahankan sebagai referensi izin; struktur sidebar kini dari tabel saas_menu. */

/** Item navigasi sidebar POS (href null = permission saja / aksi).
 *  Urutan mengikuti kelompok sidebar: Dashboard → Transaksi →
 *  Produk & Stok → Laporan & Keuangan → Pengaturan → Profile.
 *  Struktur tampil aktual berasal dari tabel saas_menu (seed MENU_TREE). */
export const MENU_ITEMS: MenuItem[] = [
  { code: "nav_dashboard", label: "Dashboard", href: "/pos/dashboard", icon: "fa-solid fa-house" },
  // Transaksi
  { code: "nav_penjualan", label: "Penjualan", href: "/pos/penjualan", icon: "fa-solid fa-cart-shopping" },
  { code: "nav_pembelian", label: "Pembelian", href: "/pos/pembelian", icon: "fa-solid fa-bag-shopping" },
  // Produk & Stok
  { code: "nav_barang", label: "Barang", href: "/pos/barang", icon: "fa-solid fa-boxes-stacked" },
  { code: "nav_kategori_barang", label: "Kategori Barang", href: "/pos/kategori", icon: "fa-solid fa-tags" },
  { code: "nav_satuan", label: "Satuan", href: "/pos/satuan", icon: "fa-solid fa-layer-group" },
  { code: "nav_supplier", label: "Supplier", href: "/pos/supplier", icon: "fa-solid fa-truck" },
  { code: "nav_setting_harga", label: "Setting Harga", href: "/pos/setting-harga", icon: "fa-solid fa-coins" },
  // Laporan & Keuangan
  { code: "nav_laporan_penjualan", label: "Laporan Penjualan", href: "/pos/laporan/penjualan", icon: "fa-solid fa-file-pdf" },
  { code: "nav_laporan_pembelian", label: "Laporan Pembelian", href: "/pos/laporan/pembelian", icon: "fa-solid fa-file-invoice-dollar" },
  { code: "nav_laporan_laba_rugi", label: "Laporan Laba Rugi", href: "/pos/laporan/laba-rugi", icon: "fa-solid fa-chart-pie" },
  { code: "nav_pengeluaran", label: "Biaya Operasional", href: "/pos/pengeluaran", icon: "fa-solid fa-money-bill-wave" },
  // Pengaturan
  { code: "nav_identitas", label: "Identitas Toko", href: "/pos/identitas", icon: "fa-solid fa-id-card" },
  { code: "nav_pengguna", label: "Pengguna", href: "/pos/pengguna", icon: "fa-solid fa-users" },
  { code: "nav_hak_akses", label: "Hak Akses", href: "/pos/hak-akses", icon: "fa-solid fa-user-shield" },
  // Profile & aksi global
  { code: "nav_profile", label: "Profile", href: "/pos/profile", icon: "fa-solid fa-user-gear" },
  { code: "nav_export_db", label: "Ekspor Data", href: null, icon: "fa-solid fa-database" },
  { code: "nav_import_db", label: "Import Data", href: null, icon: "fa-solid fa-upload" },
  { code: "nav_reset_data", label: "Reset Data", href: null, icon: "fa-solid fa-triangle-exclamation" },
  { code: "nav_logout", label: "Keluar", href: null, icon: "fa-solid fa-right-from-bracket" },
];

/** Permission hapus transaksi (bukan item menu, hanya flag hak akses). */
export const PERMISSION_ONLY_CODES: MenuCode[] = [
  "nav_hapus_penjualan",
  "nav_hapus_pembelian",
];

export const GRUP_BYPASS = "Developer";
