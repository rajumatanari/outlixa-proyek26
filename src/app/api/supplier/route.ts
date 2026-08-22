import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import moment from "moment-timezone";
import { db } from "@/lib/db";
import { mediasoftSupplier } from "@/drizzle/schema";
import { guardAksi, guardBaca } from "@/lib/api-guard";
import { supplierSchema } from "@/lib/validators/master";
import { nextKode } from "@/lib/kode-generator";

const MENU = "nav_supplier";

export async function GET() {
  const g = await guardBaca();
  if (g.error) return g.error;
  const rows = await db
    .select()
    .from(mediasoftSupplier)
    .where(eq(mediasoftSupplier.idToko, g.tokoId!))
    .orderBy(desc(mediasoftSupplier.id));
  return NextResponse.json({ ok: true, data: rows });
}

export async function POST(req: NextRequest) {
  const g = await guardAksi(MENU, "simpan");
  if (g.error) return g.error;
  const p = supplierSchema.safeParse(await req.json());
  if (!p.success) {
    return NextResponse.json(
      { ok: false, pesan: p.error.issues[0]?.message ?? "Data tidak valid" },
      { status: 400 },
    );
  }
  const kd = await nextKode("sup", g.tokoId!);
  await db.insert(mediasoftSupplier).values({
    idToko: g.tokoId!,
    kdSuplier: kd,
    namaSuplier: p.data.namaSuplier,
    alamatSuplier: p.data.alamatSuplier || null,
    noTelpHp: p.data.noTelpHp || null,
    tglWktSimpan: moment.tz("Asia/Jakarta").toDate(),
    namaPengguna: g.grup,
  });
  return NextResponse.json({ ok: true });
}

export async function PATCH(req: NextRequest) {
  const g = await guardAksi(MENU, "ubah");
  if (g.error) return g.error;
  const schema = supplierSchema.extend({ id: z.number().int().positive() });
  const p = schema.safeParse(await req.json());
  if (!p.success) {
    return NextResponse.json(
      { ok: false, pesan: p.error.issues[0]?.message ?? "Data tidak valid" },
      { status: 400 },
    );
  }
  await db
    .update(mediasoftSupplier)
    .set({
      namaSuplier: p.data.namaSuplier,
      alamatSuplier: p.data.alamatSuplier || null,
      noTelpHp: p.data.noTelpHp || null,
      tglWktEdit: moment.tz("Asia/Jakarta").toDate(),
    })
    .where(eq(mediasoftSupplier.id, p.data.id));
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const g = await guardAksi(MENU, "hapus");
  if (g.error) return g.error;
  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ ok: false, pesan: "id wajib diisi" }, { status: 400 });
  }
  try {
    await db.delete(mediasoftSupplier).where(eq(mediasoftSupplier.id, id));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, pesan: "Supplier masih dipakai transaksi pembelian." },
      { status: 409 },
    );
  }
}
