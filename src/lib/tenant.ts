import { desc, eq } from "drizzle-orm";
import moment from "moment-timezone";
import { db } from "@/lib/db";
import {
  saasLangganan,
  saasPaket,
  saasToko,
} from "@/drizzle/schema";
import { getSession } from "@/lib/auth";
import { TZ } from "@/lib/format";
import { cekIzin, loadIzinGrup } from "@/lib/menu";
import type { Izin } from "@/lib/menu";

export type StatusLangganan = "OK" | "READ_ONLY" | "LOCKED" | "SUSPENDED";

export interface InfoLangganan {
  status: StatusLangganan;
  namaPaket: string | null;
  tglBerakhir: string | null;
  sisaHari: number | null;
  pesan: string | null;
}

/** Ambil sesi + pastikan konteks tenant toko. Melempar Error jika tidak sah. */
export async function requireTenant() {
  const session = await getSession();
  if (!session || session.role !== "TOKO" || !session.tokoId) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}

export async function requirePlatform() {
  const session = await getSession();
  if (!session || session.role !== "PLATFORM") {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}

/** Seluruh izin grup pengguna yang sedang login (untuk halaman matriks). */
export async function izinGrupSaatIni(): Promise<Map<string, Izin>> {
  const session = await requireTenant();
  return loadIzinGrup(session.tokoId as number, session.grup);
}

/** Cek izin tampil (buka halaman) untuk kode menu tertentu. */
export function bolehAksesMenu(
  tokoId: number,
  grup: string,
  menuCode: string,
): Promise<boolean> {
  return cekIzin(tokoId, grup, menuCode, "tampil");
}

/** Cek izin aksi: simpan / ubah / hapus / tampil pada kode menu. */
export function bolehAksi(
  tokoId: number,
  grup: string,
  menuCode: string,
  aksi: "simpan" | "ubah" | "hapus",
): Promise<boolean> {
  return cekIzin(tokoId, grup, menuCode, aksi);
}

/**
 * Hitung status langganan efektif sebuah toko (plan.md §6):
 * - SUSPENDED → LOCKED
 * - Habis ≤7 hari → READ_ONLY; lebih dari itu → LOCKED
 */
export async function cekLangganan(tokoId: number): Promise<InfoLangganan> {
  const toko = (
    await db.select().from(saasToko).where(eq(saasToko.id, tokoId))
  )[0];
  if (!toko) {
    return {
      status: "LOCKED",
      namaPaket: null,
      tglBerakhir: null,
      sisaHari: null,
      pesan: "Data toko tidak ditemukan.",
    };
  }
  if (toko.status === "SUSPENDED") {
    return {
      status: "SUSPENDED",
      namaPaket: null,
      tglBerakhir: null,
      sisaHari: null,
      pesan: "Akun toko ditangguhkan. Hubungi Outlixa.",
    };
  }

  const terakhir = (
    await db
      .select({ l: saasLangganan, p: saasPaket })
      .from(saasLangganan)
      .innerJoin(saasPaket, eq(saasLangganan.idPaket, saasPaket.id))
      .where(eq(saasLangganan.idToko, tokoId))
      .orderBy(desc(saasLangganan.tglBerakhir))
  )[0];

  if (!terakhir) {
    return {
      status: "LOCKED",
      namaPaket: null,
      tglBerakhir: null,
      sisaHari: null,
      pesan: "Belum ada langganan aktif.",
    };
  }

  const hariIni = moment.tz(TZ).startOf("day");
  const berakhir = moment
    .tz(terakhir.l.tglBerakhir, TZ)
    .startOf("day");
  const sisaHari = berakhir.diff(hariIni, "days");

  if (sisaHari >= 0) {
    return {
      status: "OK",
      namaPaket: terakhir.p.namaPaket,
      tglBerakhir: terakhir.l.tglBerakhir,
      sisaHari,
      pesan:
        sisaHari <= 3
          ? `Langganan tersisa ${sisaHari} hari — segera perpanjang di menu Billing.`
          : null,
    };
  }

  const lewat = Math.abs(sisaHari);
  if (lewat <= 7) {
    return {
      status: "READ_ONLY",
      namaPaket: terakhir.p.namaPaket,
      tglBerakhir: terakhir.l.tglBerakhir,
      sisaHari,
      pesan: `Masa berlaku habis ${lewat} hari lalu. Transaksi dikunci — segera lakukan pembayaran.`,
    };
  }
  return {
    status: "LOCKED",
    namaPaket: terakhir.p.namaPaket,
    tglBerakhir: terakhir.l.tglBerakhir,
    sisaHari,
    pesan: "Langganan kedaluwarsa. Silakan perpanjang untuk melanjutkan.",
  };
}
