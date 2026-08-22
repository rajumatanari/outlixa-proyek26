import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { saasToko } from "@/drizzle/schema";
import { getSession } from "@/lib/auth";
import { catatLog, hitungUserToko } from "@/lib/services/billing";

async function guardPlatform() {
  const session = await getSession();
  if (!session || session.role !== "PLATFORM") {
    return null;
  }
  return session;
}

export async function GET() {
  const session = await guardPlatform();
  if (!session) {
    return NextResponse.json({ ok: false, pesan: "Akses platform ditolak." }, { status: 403 });
  }

  const toko = await db.select().from(saasToko).orderBy(desc(saasToko.id));
  const denganUser = await Promise.all(
    toko.map(async (t) => ({
      ...t,
      jumlahUser: await hitungUserToko(t.id),
    })),
  );
  return NextResponse.json({ ok: true, data: denganUser });
}

const patchSchema = z.object({
  id: z.number().int().positive(),
  status: z.enum(["TRIAL", "AKTIF", "SUSPENDED"]),
});

/** PATCH — suspend / aktifkan / ubah status toko. */
export async function PATCH(req: NextRequest) {
  const session = await guardPlatform();
  if (!session) {
    return NextResponse.json({ ok: false, pesan: "Akses platform ditolak." }, { status: 403 });
  }

  const p = patchSchema.safeParse(await req.json());
  if (!p.success) {
    return NextResponse.json({ ok: false, pesan: "Data tidak valid" }, { status: 400 });
  }

  const target = (
    await db.select().from(saasToko).where(eq(saasToko.id, p.data.id))
  )[0];
  if (!target) {
    return NextResponse.json({ ok: false, pesan: "Toko tidak ditemukan." }, { status: 404 });
  }

  await db.update(saasToko).set({ status: p.data.status }).where(eq(saasToko.id, p.data.id));
  await catatLog(
    session.email,
    `TOKO_${p.data.status}`,
    { tokoId: p.data.id, slug: target.slug, dari: target.status },
    p.data.id,
  );

  return NextResponse.json({ ok: true });
}
