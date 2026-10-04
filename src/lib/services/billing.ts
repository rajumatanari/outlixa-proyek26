import { and, desc, eq } from "drizzle-orm";
import moment from "moment-timezone";
import { envPublik } from "@/config/env";
import { db } from "@/lib/db";
import { mediasoftPengguna, saasInvoice, saasLangganan, saasLogAktivitas, saasPaket, saasToko } from "@/drizzle/schema";

const TZ = envPublik.NEXT_PUBLIC_TIMEZONE;

/** Catat aktivitas platform (Fase 6.8). */
export async function catatLog(
  actor: string,
  aksi: string,
  detail: Record<string, unknown>,
  tokoId?: number | null,
): Promise<void> {
  await db.insert(saasLogAktivitas).values({
    idToko: tokoId ?? null,
    actor,
    aksi,
    detail,
    createdAt: moment.tz(TZ).toDate(),
  });
}

/**
 * Buat invoice untuk toko pada periode tertentu ('YYYY-MM').
 * Idempotent: satu invoice per toko per periode.
 */
export async function buatInvoice(
  tokoId: number,
  periode: string,
): Promise<{ nomorInvoice: string; total: number; sudahAda: boolean }> {
  const sudahAda = (
    await db
      .select({ id: saasInvoice.id })
      .from(saasInvoice)
      .where(and(eq(saasInvoice.idToko, tokoId), eq(saasInvoice.periode, periode)))
  )[0];
  if (sudahAda) {
    const existing = (
      await db.select().from(saasInvoice).where(eq(saasInvoice.id, sudahAda.id))
    )[0];
    return { nomorInvoice: existing.nomorInvoice, total: parseFloat(existing.total), sudahAda: true };
  }

  // Paket dari langganan terakhir
  const langganan = (
    await db
      .select({ l: saasLangganan, p: saasPaket })
      .from(saasLangganan)
      .innerJoin(saasPaket, eq(saasLangganan.idPaket, saasPaket.id))
      .where(eq(saasLangganan.idToko, tokoId))
      .orderBy(desc(saasLangganan.tglBerakhir))
  )[0];
  if (!langganan) throw new Error("Toko belum memiliki langganan/paket.");

  const jumlah = parseFloat(langganan.p.hargaBulanan);
  const jatuhTempo = moment
    .tz(TZ)
    .add(14, "days")
    .format("YYYY-MM-DD");
  const urutan = (await db.select({ id: saasInvoice.id }).from(saasInvoice)).length + 1;
  const nomor = `INV-${periode.replace("-", "")}-${String(urutan).padStart(4, "0")}`;

  await db.insert(saasInvoice).values({
    nomorInvoice: nomor,
    idToko: tokoId,
    idLangganan: langganan.l.id,
    periode,
    jumlah: jumlah.toFixed(2),
    total: jumlah.toFixed(2),
    status: "UNPAID",
    jatuhTempo,
    dibuatPada: moment.tz(TZ).toDate(),
  });

  return { nomorInvoice: nomor, total: jumlah, sudahAda: false };
}

/** Perpanjang langganan terakhir toko sebanyak N hari dari batas terjauh. */
export async function perpanjangLangganan(
  tokoId: number,
  hari = 30,
): Promise<{ tglBerakhirBaru: string }> {
  const langganan = (
    await db
      .select()
      .from(saasLangganan)
      .where(eq(saasLangganan.idToko, tokoId))
      .orderBy(desc(saasLangganan.tglBerakhir))
  )[0];
  if (!langganan) throw new Error("Belum ada langganan untuk diperpanjang.");

  const sekarang = moment.tz(TZ).startOf("day");
  const berakhirLama = moment.tz(langganan.tglBerakhir, TZ).startOf("day");
  // Perpanjang dari batas lama bila masih aktif; dari hari ini bila sudah lewat
  const basis = berakhirLama.isAfter(sekarang) ? berakhirLama : sekarang;
  const baru = basis.clone().add(hari, "days");

  await db
    .update(saasLangganan)
    .set({ tglBerakhir: baru.format("YYYY-MM-DD"), status: "AKTIF" })
    .where(eq(saasLangganan.id, langganan.id));
  await db.update(saasToko).set({ status: "AKTIF" }).where(eq(saasToko.id, tokoId));

  return { tglBerakhirBaru: baru.format("YYYY-MM-DD") };
}

/** Jumlah pengguna sebuah toko. */
export async function hitungUserToko(tokoId: number): Promise<number> {
  const r = await db
    .select({ id: mediasoftPengguna.id })
    .from(mediasoftPengguna)
    .where(eq(mediasoftPengguna.idToko, tokoId));
  return r.length;
}
