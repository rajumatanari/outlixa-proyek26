/** Tipe bersama modul master data (anti-spaghetti — plan.md §12). */

export interface BarangRow {
  id: number;
  kdBarang: string;
  namaBarang: string;
  deskripsiBarang: string | null;
  fotoBarang: string | null;
  /** URL siap pakai via /api/file (file disimpan di luar public) */
  fotoUrl: string | null;
  stok: number;
  satuan: string | null;
  kategori: string | null;
  hargaJual: string;
  potongan: number;
  /** Harga modal dari harga beli supplier (diperbarui lewat transaksi pembelian). */
  hargaModal: string | null;
}

export interface SupplierRow {
  id: number;
  kdSuplier: string;
  namaSuplier: string;
  alamatSuplier: string | null;
  noTelpHp: string | null;
}

export interface OpsiSelect {
  value: string;
  label: string;
}

/** Flag izin aksi yang dihitung server lalu dikirim ke komponen client. */
export interface IzinFlags {
  bolehSimpan: boolean;
  bolehUbah: boolean;
  bolehHapus: boolean;
}
