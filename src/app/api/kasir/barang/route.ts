import { NextResponse } from "next/server";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  mediasoftBarang,
  mediasoftHarga,
  mediasoftKategoriBarang,
  mediasoftSatuan,
} from "@/drizzle/schema";
import { guardBaca } from "@/lib/api-guard";

/** Daftar barang untuk grid kasir: join harga aktif + satuan + kategori. */
export async function GET() {
  const g = await guardBaca();
  if (g.error) return g.error;
  const rows = await db
    .select({
      id: mediasoftBarang.id,
      kdBarang: mediasoftBarang.kdBarang,
      namaBarang: mediasoftBarang.namaBarang,
      fotoBarang: mediasoftBarang.fotoBarang,
      stok: mediasoftBarang.stok,
      satuan: mediasoftSatuan.namaSatuan,
      kategori: mediasoftKategoriBarang.kategoriBarang,
      hargaJual: mediasoftHarga.hargaBarang,
      potongan: mediasoftHarga.potongan,
    })
    .from(mediasoftBarang)
    .leftJoin(mediasoftSatuan, eq(mediasoftBarang.kdSatuan, mediasoftSatuan.kdSatuan))
    .leftJoin(
      mediasoftKategoriBarang,
      eq(mediasoftBarang.kdKategoriBarang, mediasoftKategoriBarang.kdKategoriBarang),
    )
    .leftJoin(
      mediasoftHarga,
      and(eq(mediasoftHarga.idBarang, mediasoftBarang.id), eq(mediasoftHarga.idToko, g.tokoId!)),
    )
    .where(eq(mediasoftBarang.idToko, g.tokoId!))
    .orderBy(asc(mediasoftBarang.namaBarang));

  const data = rows.map((r) => ({
    ...r,
    fotoUrl: r.fotoBarang ? `/api/file/${r.fotoBarang}` : null,
  }));
  return NextResponse.json({ ok: true, data });
}
