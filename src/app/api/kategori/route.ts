import { NextRequest, NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { mediasoftKategoriBarang } from "@/drizzle/schema";
import { guardAksi, guardBaca } from "@/lib/api-guard";
import { kategoriSchema } from "@/lib/validators/master";

const MENU = "nav_kategori_barang";

export async function GET() {
  const g = await guardBaca();
  if (g.error) return g.error;
  const rows = await db
    .select()
    .from(mediasoftKategoriBarang)
    .where(eq(mediasoftKategoriBarang.idToko, g.tokoId!))
    .orderBy(asc(mediasoftKategoriBarang.kategoriBarang));
  return NextResponse.json({ ok: true, data: rows });
}

export async function POST(req: NextRequest) {
  const g = await guardAksi(MENU, "simpan");
  if (g.error) return g.error;
  const p = kategoriSchema.safeParse(await req.json());
  if (!p.success) {
    return NextResponse.json(
      { ok: false, pesan: p.error.issues[0]?.message ?? "Data tidak valid" },
      { status: 400 },
    );
  }
  await db.insert(mediasoftKategoriBarang).values({
    idToko: g.tokoId!,
    kategoriBarang: p.data.kategoriBarang,
  });
  return NextResponse.json({ ok: true });
}

export async function PATCH(req: NextRequest) {
  const g = await guardAksi(MENU, "ubah");
  if (g.error) return g.error;
  const schema = kategoriSchema.extend({
    kdKategoriBarang: z.number().int().positive(),
  });
  const p = schema.safeParse(await req.json());
  if (!p.success) {
    return NextResponse.json(
      { ok: false, pesan: p.error.issues[0]?.message ?? "Data tidak valid" },
      { status: 400 },
    );
  }
  await db
    .update(mediasoftKategoriBarang)
    .set({ kategoriBarang: p.data.kategoriBarang })
    .where(eq(mediasoftKategoriBarang.kdKategoriBarang, p.data.kdKategoriBarang));
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const g = await guardAksi(MENU, "hapus");
  if (g.error) return g.error;
  const kd = Number(req.nextUrl.searchParams.get("kd"));
  if (!kd) {
    return NextResponse.json({ ok: false, pesan: "kd wajib diisi" }, { status: 400 });
  }
  try {
    await db
      .delete(mediasoftKategoriBarang)
      .where(eq(mediasoftKategoriBarang.kdKategoriBarang, kd));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, pesan: "Kategori masih dipakai oleh barang, tidak bisa dihapus." },
      { status: 409 },
    );
  }
}
