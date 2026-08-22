/** Tipe bersama modul transaksi (anti-spaghetti — plan.md §12). */

export interface BarangKasir {
  id: number;
  kdBarang: string;
  namaBarang: string;
  fotoUrl: string | null;
  stok: number;
  satuan: string | null;
  hargaJual: string;
  potongan: number;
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

export function hitungTotal(item: KeranjangItem): number {
  const bruto = item.harga * item.qty;
  return bruto - (bruto * item.disc) / 100;
}

export function rupiah(nilai: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(nilai);
}
