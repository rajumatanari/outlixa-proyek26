import { NextRequest, NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { saasPaket } from "@/drizzle/schema";
import { getSession } from "@/lib/auth";
import { catatLog } from "@/lib/services/billing";

async function guardPlatform() {
  return (await getSession())?.role === "PLATFORM" ? true : false;
}

export async function GET() {
  if (!(await guardPlatform())) {
    return NextResponse.json({ ok: false, pesan: "Akses platform ditolak." }, { status: 403 });
  }
  const rows = await db.select().from(saasPaket).orderBy(asc(saasPaket.urutan));
  return NextResponse.json({ ok: true, data: rows });
}

const paketSchema = z.object({
  id: z.number().int().positive(),
  namaPaket: z.string().trim().min(1).max(100),
  hargaBulanan: z.number().min(0),
  maxUser: z.number().int().min(1),
  maxBarang: z.number().int().min(1),
  fitur: z.array(z.string().trim()).max(15),
  isActive: z.boolean(),
});

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (session?.role !== "PLATFORM") {
    return NextResponse.json({ ok: false, pesan: "Akses platform ditolak." }, { status: 403 });
  }

  const p = paketSchema.safeParse(await req.json());
  if (!p.success) {
    return NextResponse.json(
      { ok: false, pesan: p.error.issues[0]?.message ?? "Data tidak valid" },
      { status: 400 },
    );
  }
  const { id, ...fields } = p.data;

  const ada = (await db.select().from(saasPaket).where(eq(saasPaket.id, id)))[0];
  if (!ada) {
    return NextResponse.json({ ok: false, pesan: "Paket tidak ditemukan." }, { status: 404 });
  }

  await db
    .update(saasPaket)
    .set({ ...fields, hargaBulanan: fields.hargaBulanan.toFixed(2) })
    .where(eq(saasPaket.id, id));
  await catatLog(session.email ?? "platform", "PAKET_UBAH", { id, nama: fields.namaPaket });

  return NextResponse.json({ ok: true });
}
