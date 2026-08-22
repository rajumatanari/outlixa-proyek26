import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { mediasoftIdentitas } from "@/drizzle/schema";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "TOKO" || !session.tokoId) {
    return NextResponse.json({ ok: false, pesan: "Belum login." }, { status: 401 });
  }
  const row = (
    await db.select().from(mediasoftIdentitas).where(eq(mediasoftIdentitas.idToko, session.tokoId))
  )[0];
  return NextResponse.json({ ok: true, data: row ?? null });
}

const schema = z.object({
  namatoko: z.string().trim().min(2, "Nama toko wajib diisi").max(255),
  alamattoko: z.string().trim().max(500).optional(),
  nomortelptoko: z
    .string()
    .trim()
    .max(20)
    .regex(/^[0-9+\-() ]*$/, "Nomor telepon tidak valid")
    .optional(),
  nomorwaowner: z
    .string()
    .trim()
    .max(14)
    .regex(/^[0-9]*$/, "Hanya angka")
    .optional(),
  alamatemailowner: z
    .union([z.string().trim().email("Format email tidak valid"), z.literal(""), z.undefined()])
    .optional(),
});

/** PATCH — update identitas toko (1 baris per toko). */
export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "TOKO" || !session.tokoId) {
    return NextResponse.json({ ok: false, pesan: "Belum login." }, { status: 401 });
  }
  const tokoId = session.tokoId as number;

  const p = schema.safeParse(await req.json());
  if (!p.success) {
    return NextResponse.json(
      { ok: false, pesan: p.error.issues[0]?.message ?? "Data tidak valid" },
      { status: 400 },
    );
  }

  const nilai = {
    namatoko: p.data.namatoko,
    alamattoko: p.data.alamattoko || null,
    nomortelptoko: p.data.nomortelptoko || null,
    nomorwaowner: p.data.nomorwaowner || null,
    alamatemailowner: p.data.alamatemailowner || null,
  };

  // Upsert: toko lama belum tentu punya baris identitas
  const ada = (
    await db.select().from(mediasoftIdentitas).where(eq(mediasoftIdentitas.idToko, tokoId))
  )[0];
  if (ada) {
    await db.update(mediasoftIdentitas).set(nilai).where(eq(mediasoftIdentitas.id, ada.id));
  } else {
    await db.insert(mediasoftIdentitas).values({ idToko: tokoId, ...nilai });
  }

  return NextResponse.json({ ok: true });
}
