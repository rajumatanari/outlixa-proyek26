import moment from "moment-timezone";
import { envPublik } from "@/config/env";

export const TZ = envPublik.NEXT_PUBLIC_TIMEZONE;

const BULAN_INDONESIA = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

function keMoment(tgl: Date | string | null | undefined): moment.Moment | null {
  if (!tgl) return null;
  if (tgl instanceof Date) {
    const m = moment(tgl).tz(TZ);
    return m.isValid() ? m : null;
  }
  const s = tgl.trim();
  if (!s) return null;
  if (/^\d{1,2}\/\d{1,2}\/\d{4}/.test(s)) {
    const m = moment.tz(
      s,
      ["DD/MM/YYYY HH:mm:ss", "DD/MM/YYYY HH:mm", "DD/MM/YYYY"],
      TZ
    );
    return m.isValid() ? m : null;
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const m = moment.tz(s, "YYYY-MM-DD", TZ);
    return m.isValid() ? m : null;
  }
  const m = moment.tz(s, TZ);
  return m.isValid() ? m : null;
}

function tanggalMoment(m: moment.Moment): string {
  return `${m.date()} ${BULAN_INDONESIA[m.month()]} ${m.year()}`;
}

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

/** Format tanggal-waktu ke WIB: 19 Desember 2026 11:46:20 Wib */
export function formatWib(tgl: Date | string | null | undefined): string {
  const m = keMoment(tgl);
  if (!m) return tgl ? String(tgl) : "-";
  return `${tanggalMoment(m)} ${m.format("HH:mm:ss")} Wib`;
}

/** Format tanggal saja ke WIB: 19 Desember 2026 */
export function tanggalWib(tgl: Date | string | null | undefined): string {
  const m = keMoment(tgl);
  if (!m) return tgl ? String(tgl) : "-";
  return tanggalMoment(m);
}

/** Sekarang dalam UTC (untuk disimpan ke kolom DATETIME). */
export function nowUtc(): Date {
  return moment.utc().toDate();
}

/** Konversi input lokal WIB (string) menjadi Date UTC untuk disimpan. */
export function wibToUtc(input: string): Date {
  return moment.tz(input, TZ).utc().toDate();
}
