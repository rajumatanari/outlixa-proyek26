import { desc, eq } from "drizzle-orm";
import moment from "moment-timezone";
import { db } from "@/lib/db";

const TZ = "Asia/Jakarta";
const PAD = 5;

function pad(n: number): string {
  return String(n).padStart(PAD, "0");
}

/**
 * Generator kode transaksi per toko, pola: PREFIX-YYMM-00001
 * (kd unik per toko dijamin UNIQUE(id_toko, kd)).
 */
export async function nextKode(
  tabel: "jual" | "beli" | "nyetok" | "print_masuk" | "print_keluar" | "print_shift" | "sup",
  idToko: number,
): Promise<string> {
  const ym = moment.tz(TZ).format("YYMM");

  let lastKd: string | null = null;
  if (tabel === "jual") {
    const { mediasoftPenjualan } = await import("@/drizzle/schema");
    const r = await db
      .select({ kd: mediasoftPenjualan.kdTansaksiJual })
      .from(mediasoftPenjualan)
      .where(eq(mediasoftPenjualan.idToko, idToko))
      .orderBy(desc(mediasoftPenjualan.id))
      .limit(1);
    lastKd = r[0]?.kd ?? null;
  } else if (tabel === "beli") {
    const { mediasoftPembelian } = await import("@/drizzle/schema");
    const r = await db
      .select({ kd: mediasoftPembelian.kdTansaksiBeli })
      .from(mediasoftPembelian)
      .where(eq(mediasoftPembelian.idToko, idToko))
      .orderBy(desc(mediasoftPembelian.id))
      .limit(1);
    lastKd = r[0]?.kd ?? null;
  } else if (tabel === "sup") {
    const { mediasoftSupplier } = await import("@/drizzle/schema");
    const r = await db
      .select({ kd: mediasoftSupplier.kdSuplier })
      .from(mediasoftSupplier)
      .where(eq(mediasoftSupplier.idToko, idToko))
      .orderBy(desc(mediasoftSupplier.id))
      .limit(1);
    lastKd = r[0]?.kd ?? null;
  }

  const prefixMap: Record<string, string> = {
    jual: "JUAL",
    beli: "BELI",
    nyetok: "NYETOK",
    print_masuk: "PRN-M",
    print_keluar: "PRN-K",
    print_shift: "PRN-S",
    sup: "SUP",
  };
  const prefix = prefixMap[tabel];

  // Ambil nomor urut dari kode terakhir dengan prefix & periode sama
  let seq = 0;
  if (lastKd && lastKd.startsWith(`${prefix}-${ym}-`)) {
    seq = parseInt(lastKd.split("-").pop() ?? "0", 10) || 0;
  }
  return `${prefix}-${ym}-${pad(seq + 1)}`;
}

/** Kode barang: BRG-{seq} unik per toko (cek DB). */
export async function nextKodeBarang(idToko: number): Promise<string> {
  const { mediasoftBarang } = await import("@/drizzle/schema");
  const r = await db
    .select({ id: mediasoftBarang.id })
    .from(mediasoftBarang)
    .where(eq(mediasoftBarang.idToko, idToko))
    .orderBy(desc(mediasoftBarang.id))
    .limit(1);
  const lastId = r[0]?.id ?? 0;
  return `BRG-${String(lastId + 1).padStart(4, "0")}`;
}
