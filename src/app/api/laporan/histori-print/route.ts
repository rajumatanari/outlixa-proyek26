import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import moment from "moment-timezone";
import { db } from "@/lib/db";
import {
  mediasoftHistoriprintGantishift,
  mediasoftHistoriprintPemasukan,
  mediasoftHistoriprintPengeluaran,
} from "@/drizzle/schema";
import { getSession } from "@/lib/auth";
import { cekIzin } from "@/lib/menu";
import { nextKode } from "@/lib/kode-generator";

/** GET ?jenis=pemasukan|pengeluaran|gantishift — daftar histori print. */
export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "TOKO" || !session.tokoId) {
    return NextResponse.json({ ok: false, pesan: "Belum login." }, { status: 401 });
  }
  const tokoId = session.tokoId as number;
  const jenis = req.nextUrl.searchParams.get("jenis") ?? "pemasukan";

  let rows: unknown[] = [];
  if (jenis === "pemasukan") {
    rows = await db
      .select()
      .from(mediasoftHistoriprintPemasukan)
      .where(eq(mediasoftHistoriprintPemasukan.idToko, tokoId))
      .orderBy(desc(mediasoftHistoriprintPemasukan.id))
      .limit(100);
  } else if (jenis === "pengeluaran") {
    rows = await db
      .select()
      .from(mediasoftHistoriprintPengeluaran)
      .where(eq(mediasoftHistoriprintPengeluaran.idToko, tokoId))
      .orderBy(desc(mediasoftHistoriprintPengeluaran.id))
      .limit(100);
  } else if (jenis === "gantishift") {
    rows = await db
      .select()
      .from(mediasoftHistoriprintGantishift)
      .where(eq(mediasoftHistoriprintGantishift.idToko, tokoId))
      .orderBy(desc(mediasoftHistoriprintGantishift.id))
      .limit(100);
  }
  return NextResponse.json({ ok: true, data: rows });
}

const postSchema = z.object({
  jenis: z.enum(["pemasukan", "pengeluaran", "gantishift"]),
  dariTanggal: z.string().optional(),
  sampaiTanggal: z.string().optional(),
});

/** POST — catat histori setiap cetak laporan / ganti shift (alur sistem lama). */
export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "TOKO" || !session.tokoId) {
    return NextResponse.json({ ok: false, pesan: "Belum login." }, { status: 401 });
  }
  const tokoId = session.tokoId as number;

  const p = postSchema.safeParse(await req.json());
  if (!p.success) {
    return NextResponse.json({ ok: false, pesan: "Data tidak valid" }, { status: 400 });
  }
  const { jenis } = p.data;

  try {
    const now = moment.tz("Asia/Jakarta").toDate();
    if (jenis === "gantishift") {
      const kd = await nextKode("print_shift", tokoId);
      await db.insert(mediasoftHistoriprintGantishift).values({
        idToko: tokoId,
        kdPrintGantiShift: kd,
        tglWktPrint: now,
        usernamePrint: session.namaLengkap,
      });
      return NextResponse.json({ ok: true, data: { kode: kd, tgl: now.toISOString() } });
    }

    if (!p.data.dariTanggal || !p.data.sampaiTanggal) {
      return NextResponse.json(
        { ok: false, pesan: "Rentang tanggal wajib untuk cetak laporan." },
        { status: 400 },
      );
    }

    if (jenis === "pemasukan") {
      const kd = await nextKode("print_masuk", tokoId);
      await db.insert(mediasoftHistoriprintPemasukan).values({
        idToko: tokoId,
        kdPrintMasuk: kd,
        tglWktPrint: now,
        usernamePrint: session.namaLengkap,
        dariTanggal: p.data.dariTanggal,
        sampaiTanggal: p.data.sampaiTanggal,
      });
      return NextResponse.json({ ok: true, data: { kode: kd, tgl: now.toISOString() } });
    }

    const kd = await nextKode("print_keluar", tokoId);
    await db.insert(mediasoftHistoriprintPengeluaran).values({
      idToko: tokoId,
      kdPrintKeluar: kd,
      tglWktPrint: now,
      usernamePrint: session.namaLengkap,
      dariTanggal: p.data.dariTanggal,
      sampaiTanggal: p.data.sampaiTanggal,
    });
    return NextResponse.json({ ok: true, data: { kode: kd, tgl: now.toISOString() } });
  } catch (err) {
    console.error("histori-print POST:", err);
    return NextResponse.json({ ok: false, pesan: "Gagal mencatat histori print." }, { status: 500 });
  }
}
