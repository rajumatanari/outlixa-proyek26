import { NextResponse } from "next/server";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  outlixaBarang,
  outlixaHarga,
  outlixaKategoriBarang,
  outlixaSatuan,
} from "@/drizzle/schema";
import { guardBaca } from "@/lib/api-guard";

/** Daftar barang untuk grid kasir: join harga aktif + satuan + kategori. */
export async function GET() {
  const g = await guardBaca();
  if (g.error) return g.error;
  const rows = await db
    .select({
      id: outlixaBarang.id,
      kdBarang: outlixaBarang.kdBarang,
      namaBarang: outlixaBarang.namaBarang,
      fotoBarang: outlixaBarang.fotoBarang,
      stok: outlixaBarang.stok,
      satuan: outlixaSatuan.namaSatuan,
      kategori: outlixaKategoriBarang.kategoriBarang,
      hargaJual: outlixaHarga.hargaBarang,
      potongan: outlixaHarga.potongan,
    })
    .from(outlixaBarang)
    .leftJoin(outlixaSatuan, eq(outlixaBarang.kdSatuan, outlixaSatuan.kdSatuan))
    .leftJoin(
      outlixaKategoriBarang,
      eq(outlixaBarang.kdKategoriBarang, outlixaKategoriBarang.kdKategoriBarang),
    )
    .leftJoin(
      outlixaHarga,
      and(eq(outlixaHarga.idBarang, outlixaBarang.id), eq(outlixaHarga.idToko, g.tokoId!)),
    )
    .where(eq(outlixaBarang.idToko, g.tokoId!))
    .orderBy(asc(outlixaBarang.namaBarang));

  const data = rows.map((r) => ({
    ...r,
    fotoUrl: r.fotoBarang ? `/api/file/${r.fotoBarang}` : null,
  }));
  return NextResponse.json({ ok: true, data });
}
