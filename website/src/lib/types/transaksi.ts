/** Tipe bersama modul transaksi (anti-spaghetti — plan.md §12). */

export interface BarangKasir {
  id: number;
  kdBarang: string;
  namaBarang: string;
  fotoUrl: string | null;
  stok: number;
  satuan: string | null;
  hargaJual: string;
  potongan: number | null;
}

export interface KeranjangItem {
  idBarang: number;
  kdBarang: string;
  nama: string;
  harga: number;
  qty: number;
  disc: number;
  stokTersedia: number;
}

/** Harga satuan setelah dipotong diskon/potongan (%). */
export function hargaSetelahDiskon(harga: number, disc: number): number {
  return harga - (harga * disc) / 100;
}

export function hitungTotal(item: KeranjangItem): number {
  return hargaSetelahDiskon(item.harga, item.disc) * item.qty;
}

export function rupiah(nilai: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(nilai);
}
