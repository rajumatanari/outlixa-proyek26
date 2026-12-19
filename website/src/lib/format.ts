import moment from "moment-timezone";
import { envPublik } from "@/config/env";

export const TZ = envPublik.NEXT_PUBLIC_TIMEZONE;

export function formatRupiah(nilai: number | string | null | undefined): string {
  const n = typeof nilai === "string" ? parseFloat(nilai) : (nilai ?? 0);
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(isNaN(n as number) ? 0 : (n as number));
}

/** Ambil angka bulat dari teks input rupiah, mis. "Rp 60.000" → 60000. */
export function parseRupiahInput(teks: string): number {
  const digit = teks.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
  return digit ? Number(digit) : 0;
}

export function formatAngka(nilai: number | string | null | undefined): string {
  const n = typeof nilai === "string" ? parseFloat(nilai) : (nilai ?? 0);
  return new Intl.NumberFormat("id-ID").format(isNaN(n as number) ? 0 : (n as number));
}

/** Format tanggal-waktu ke WIB: DD/MM/YYYY HH:mm:ss */
export function formatWib(tgl: Date | string | null | undefined): string {
  if (!tgl) return "-";
  return moment.tz(tgl, TZ).format("DD/MM/YYYY HH:mm:ss");
}

/** Format tanggal saja WIB: DD/MM/YYYY */
export function tanggalWib(tgl: Date | string | null | undefined): string {
  if (!tgl) return "-";
  return moment.tz(tgl, TZ).format("DD/MM/YYYY");
}

/** Sekarang dalam UTC (untuk disimpan ke kolom DATETIME). */
export function nowUtc(): Date {
  return moment.utc().toDate();
}

/** Konversi input lokal WIB (string) menjadi Date UTC untuk disimpan. */
export function wibToUtc(input: string): Date {
  return moment.tz(input, TZ).utc().toDate();
}
