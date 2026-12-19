/** Tipe & opsi bersama modul biaya operasional. */

export interface PengeluaranRow {
  id: number;
  tanggal: string;
  kategori: string;
  nominal: string;
  keterangan: string | null;
  metodeBayar: string;
  namaPengguna: string | null;
  tglWktInput: string | null;
}

export const KATEGORI_PENGELUARAN = [
  { value: "sewa", label: "Sewa" },
  { value: "listrik", label: "Listrik" },
  { value: "gaji", label: "Gaji" },
  { value: "transport", label: "Transport" },
  { value: "lainnya", label: "Lainnya" },
] as const;

export const METODE_PEMBAYARAN = [
  { value: "TUNAI", label: "Tunai" },
  { value: "QRIS", label: "QRIS" },
  { value: "TRANSFER", label: "Transfer" },
  { value: "DEBIT", label: "Debit" },
] as const;

export function labelKategoriPengeluaran(k: string): string {
  return KATEGORI_PENGELUARAN.find((o) => o.value === k)?.label ?? k;
}
