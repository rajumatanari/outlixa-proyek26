import { NextRequest, NextResponse } from "next/server";
import { and, desc, eq, gte, lte, sql } from "drizzle-orm";
import moment from "moment-timezone";
import { db } from "@/lib/db";
import {
  mediasoftIdentitas,
  mediasoftPembelian,
  mediasoftPenjualan,
  mediasoftSupplier,
} from "@/drizzle/schema";
import { getSession } from "@/lib/auth";
import { cekIzin } from "@/lib/menu";
import { TZ } from "@/lib/format";

/**
 * GET /api/laporan/[jenis]?dari=&sampai=
 * Ringkasan (harian/bulanan/tahunan/seluruhnya), tren 12 bulan, daftar transaksi.
 */
export async function GET(
  req: NextRequest,
  ctx: { params: Promise<{ jenis: string }> },
) {
  const session = await getSession();
  if (!session || session.role !== "TOKO" || !session.tokoId) {
    return NextResponse.json({ ok: false, pesan: "Belum login." }, { status: 401 });
  }
  const tokoId = session.tokoId as number;

  const { jenis } = await ctx.params;
  if (jenis !== "penjualan" && jenis !== "pembelian") {
    return NextResponse.json({ ok: false, pesan: "Jenis laporan tidak dikenal." }, { status: 400 });
  }
  const menuCode =
    jenis === "penjualan" ? "nav_laporan_penjualan" : "nav_laporan_pembelian";
  const boleh = await cekIzin(tokoId, session.grup, menuCode, "tampil");
  if (!boleh) {
    return NextResponse.json(
      { ok: false, pesan: "Tidak punya akses laporan ini." },
      { status: 403 },
    );
  }

  const isJual = jenis === "penjualan";
  const tabel = isJual ? mediasoftPenjualan : mediasoftPembelian;
  const kolomTgl = tabel.tglWktTransaksi;
  const kolomTotal = isJual
    ? mediasoftPenjualan.subTotal
    : mediasoftPembelian.subTotal;

  const sekarang = moment.tz(TZ);

  async function totalAntara(dari: Date, sampai: Date): Promise<number> {
    const r = await db
      .select({ t: sql<string>`coalesce(sum(${kolomTotal}),0)` })
      .from(tabel)
      .where(and(eq(tabel.idToko, tokoId), gte(kolomTgl, dari), lte(kolomTgl, sampai)));
    return parseFloat(r[0]?.t ?? "0");
  }

  const [harian, bulanan, tahunan] = await Promise.all([
    totalAntara(sekarang.clone().startOf("day").toDate(), sekarang.clone().endOf("day").toDate()),
    totalAntara(sekarang.clone().startOf("month").toDate(), sekarang.clone().endOf("month").toDate()),
    totalAntara(sekarang.clone().startOf("year").toDate(), sekarang.clone().endOf("year").toDate()),
  ]);
  const semuaRow = await db
    .select({ t: sql<string>`coalesce(sum(${kolomTotal}),0)` })
    .from(tabel)
    .where(eq(tabel.idToko, tokoId));
  const seluruhnya = parseFloat(semuaRow[0]?.t ?? "0");

  // Tren 12 bulan terakhir
  const awal12 = sekarang.clone().subtract(11, "months").startOf("month").toDate();
  const rows12 = await db
    .select({ tgl: kolomTgl, total: kolomTotal })
    .from(tabel)
    .where(and(eq(tabel.idToko, tokoId), gte(kolomTgl, awal12)));
  const perBulan = new Map<string, number>();
  for (let i = 11; i >= 0; i--) {
    perBulan.set(sekarang.clone().subtract(i, "months").format("YYYY-MM"), 0);
  }
  for (const r of rows12) {
    if (!r.tgl) continue;
    const k = moment(r.tgl).tz(TZ).format("YYYY-MM");
    if (perBulan.has(k)) perBulan.set(k, (perBulan.get(k) ?? 0) + parseFloat(r.total));
  }
  const trenBulanan = Array.from(perBulan.entries()).map(([k, v]) => ({
    label: moment(`${k}-01`).format("MMM"),
    nilai: v,
  }));

  // Daftar transaksi rentang (default: bulan berjalan)
  const dariParam = req.nextUrl.searchParams.get("dari");
  const sampaiParam = req.nextUrl.searchParams.get("sampai");
  const kondisi = [eq(tabel.idToko, tokoId)];
  if (dariParam) kondisi.push(gte(kolomTgl, new Date(`${dariParam}T00:00:00Z`)));
  else kondisi.push(gte(kolomTgl, sekarang.clone().startOf("month").toDate()));
  if (sampaiParam) kondisi.push(lte(kolomTgl, new Date(`${sampaiParam}T23:59:59Z`)));

  const daftarRaw = isJual
    ? await db
        .select({
          id: mediasoftPenjualan.id,
          kode: mediasoftPenjualan.kdTansaksiJual,
          tgl: mediasoftPenjualan.tglWktTransaksi,
          totalQty: mediasoftPenjualan.totalQty,
          subTotal: mediasoftPenjualan.subTotal,
          pihak: mediasoftPenjualan.jenisPembayaran,
        })
        .from(mediasoftPenjualan)
        .where(and(...kondisi))
        .orderBy(desc(mediasoftPenjualan.tglWktTransaksi))
        .limit(300)
    : await db
        .select({
          id: mediasoftPembelian.id,
          kode: mediasoftPembelian.kdTansaksiBeli,
          tgl: mediasoftPembelian.tglWktTransaksi,
          totalQty: mediasoftPembelian.totalQty,
          subTotal: mediasoftPembelian.subTotal,
          pihak: sql<string>`coalesce(${mediasoftSupplier.namaSuplier}, 'Tanpa Supplier')`,
        })
        .from(mediasoftPembelian)
        .leftJoin(mediasoftSupplier, eq(mediasoftPembelian.idSuplier, mediasoftSupplier.id))
        .where(and(...kondisi))
        .orderBy(desc(mediasoftPembelian.tglWktTransaksi))
        .limit(300);

  const daftar = daftarRaw.map((d) => ({
    ...d,
    pihak: d.pihak ?? "-",
  }));

  // Identitas toko untuk kop laporan cetak
  const identitas = (
    await db.select().from(mediasoftIdentitas).where(eq(mediasoftIdentitas.idToko, tokoId))
  )[0];

  return NextResponse.json({
    ok: true,
    data: {
      ringkasan: { harian, bulanan, tahunan, seluruhnya },
      trenBulanan,
      daftar,
      identitas: identitas?.namatoko ?? null,
      dibuatPada: sekarang.format("DD/MM/YYYY HH:mm"),
    },
  });
}
