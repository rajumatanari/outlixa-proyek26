import { and, eq, like } from "drizzle-orm";
import moment from "moment-timezone";
import { envPublik } from "@/config/env";
import { db } from "@/lib/db";
import {
  mediasoftBarang,
  mediasoftPembelian,
  mediasoftPenjualan,
  mediasoftPenyetokkan,
  mediasoftSupplier,
  mediasoftHistoriprintPemasukan,
  mediasoftHistoriprintPengeluaran,
  mediasoftHistoriprintGantishift,
} from "@/drizzle/schema";

const TZ = envPublik.NEXT_PUBLIC_TIMEZONE;
const PAD = 5;

function pad(n: number): string {
  return String(n).padStart(PAD, "0");
}

type JenisKode =
  | "jual"
  | "beli"
  | "nyetok"
  | "print_masuk"
  | "print_keluar"
  | "print_shift"
  | "sup";

const PREFIX: Record<JenisKode, string> = {
  jual: "JUAL",
  beli: "BELI",
  nyetok: "NYETOK",
  print_masuk: "PRN-M",
  print_keluar: "PRN-K",
  print_shift: "PRN-S",
  sup: "SUP",
};

/**
 * Generator kode transaksi per toko, pola: PREFIX-YYMM-00001.
 * Selalu menghitung nomor urut TERBESAR yang sudah dipakai pada
 * periode berjalan agar tidak menghasilkan kode duplikat.
 */
export async function nextKode(
  jenis: JenisKode,
  idToko: number,
): Promise<string> {
  const ym = moment.tz(TZ).format("YYMM");
  const prefix = PREFIX[jenis];
  const pola = `${prefix}-${ym}-%`;

  // Peta jenis -> kolom kd tabel terkait
  const kolom = {
    jual: mediasoftPenjualan.kdTansaksiJual,
    beli: mediasoftPembelian.kdTansaksiBeli,
    sup: mediasoftSupplier.kdSuplier,
    nyetok: mediasoftPenyetokkan.kdPenyetokkan,
    print_masuk: mediasoftHistoriprintPemasukan.kdPrintMasuk,
    print_keluar: mediasoftHistoriprintPengeluaran.kdPrintKeluar,
    print_shift: mediasoftHistoriprintGantishift.kdPrintGantiShift,
  }[jenis];
  const tabel = {
    jual: mediasoftPenjualan,
    beli: mediasoftPembelian,
    sup: mediasoftSupplier,
    nyetok: mediasoftPenyetokkan,
    print_masuk: mediasoftHistoriprintPemasukan,
    print_keluar: mediasoftHistoriprintPengeluaran,
    print_shift: mediasoftHistoriprintGantishift,
  }[jenis];

  const rows = await db
    .select({ kd: kolom })
    .from(tabel)
    .where(and(eq(tabel.idToko, idToko), like(kolom, pola)));

  let max = 0;
  for (const r of rows) {
    const n = parseInt(r.kd.split("-").pop() ?? "0", 10);
    if (!isNaN(n) && n > max) max = n;
  }
  return `${prefix}-${ym}-${pad(max + 1)}`;
}

/** Kode barang: BRG-{max+1} unik per toko. */
export async function nextKodeBarang(idToko: number): Promise<string> {
  const rows = await db
    .select({ kd: mediasoftBarang.kdBarang })
    .from(mediasoftBarang)
    .where(and(eq(mediasoftBarang.idToko, idToko), like(mediasoftBarang.kdBarang, "BRG-%")));

  let max = 0;
  for (const r of rows) {
    const n = parseInt(r.kd.replace("BRG-", ""), 10);
    if (!isNaN(n) && n > max) max = n;
  }
  return `BRG-${String(max + 1).padStart(4, "0")}`;
}
