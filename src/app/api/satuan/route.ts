import { NextRequest, NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { mediasoftSatuan } from "@/drizzle/schema";
import { guardAksi, guardBaca } from "@/lib/api-guard";
import { satuanSchema } from "@/lib/validators/master";

const MENU = "nav_satuan";

export async function GET() {
  const g = await guardBaca();
  if (g.error) return g.error;
  const rows = await db
    .select()
    .from(mediasoftSatuan)
    .where(eq(mediasoftSatuan.idToko, g.tokoId!))
    .orderBy(asc(mediasoftSatuan.namaSatuan));
  return NextResponse.json({ ok: true, data: rows });
}

export async function POST(req: NextRequest) {
  const g = await guardAksi(MENU, "simpan");
  if (g.error) return g.error;
  const p = satuanSchema.safeParse(await req.json());
  if (!p.success) {
    return NextResponse.json(
      { ok: false, pesan: p.error.issues[0]?.message ?? "Data tidak valid" },
      { status: 400 },
    );
  }
  await db.insert(mediasoftSatuan).values({
    idToko: g.tokoId!,
    namaSatuan: p.data.namaSatuan,
  });
  return NextResponse.json({ ok: true });
}

export async function PATCH(req: NextRequest) {
  const g = await guardAksi(MENU, "ubah");
  if (g.error) return g.error;
  const schema = satuanSchema.extend({ kdSatuan: z.number().int().positive() });
  const p = schema.safeParse(await req.json());
  if (!p.success) {
    return NextResponse.json(
      { ok: false, pesan: p.error.issues[0]?.message ?? "Data tidak valid" },
      { status: 400 },
    );
  }
  await db
    .update(mediasoftSatuan)
    .set({ namaSatuan: p.data.namaSatuan })
    .where(eq(mediasoftSatuan.kdSatuan, p.data.kdSatuan));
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
    await db.delete(mediasoftSatuan).where(eq(mediasoftSatuan.kdSatuan, kd));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, pesan: "Satuan masih dipakai oleh barang, tidak bisa dihapus." },
      { status: 409 },
    );
  }
}
