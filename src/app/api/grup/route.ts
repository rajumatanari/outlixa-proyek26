import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import {
  mediasoftGrupPengguna,
  mediasoftGrupPenggunaHakAkses,
  mediasoftPengguna,
} from "@/drizzle/schema";
import { getSession } from "@/lib/auth";

async function guardUbahGrup() {
  const session = await getSession();
  if (!session || session.role !== "TOKO" || !session.tokoId) return null;
  const boleh =
    session.grup === "Developer" ||
    (await cekIzinHakAkses(session.tokoId, session.grup, "ubah"));
  return boleh ? session : null;
}

async function cekIzinHakAkses(tokoId: number, grup: string, aksi: string) {
  const { loadIzinGrup } = await import("@/lib/menu");
  const izin = await loadIzinGrup(tokoId, grup);
  return izin.get("nav_hak_akses")?.[aksi as "ubah"] ?? false;
}

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "TOKO" || !session.tokoId) {
    return NextResponse.json({ ok: false, pesan: "Belum login." }, { status: 401 });
  }
  const rows = await db
    .select()
    .from(mediasoftGrupPengguna)
    .where(eq(mediasoftGrupPengguna.idToko, session.tokoId));
  return NextResponse.json({ ok: true, data: rows });
}

const buatSchema = z.object({
  namaGrup: z
    .string()
    .trim()
    .min(2, "Nama grup minimal 2 karakter")
    .max(50)
    .regex(/^[a-zA-Z0-9 _-]+$/, "Hanya huruf, angka, spasi, - dan _"),
});

/** POST — tambah grup baru + baris izin default semua False. */
export async function POST(req: NextRequest) {
  const session = await guardUbahGrup();
  if (!session) {
    return NextResponse.json(
      { ok: false, pesan: "Tidak punya izin mengelola grup." },
      { status: 403 },
    );
  }
  const tokoId = session.tokoId as number;

  const p = buatSchema.safeParse(await req.json());
  if (!p.success) {
    return NextResponse.json(
      { ok: false, pesan: p.error.issues[0]?.message ?? "Data tidak valid" },
      { status: 400 },
    );
  }

  const ada = (
    await db
      .select()
      .from(mediasoftGrupPengguna)
      .where(and(eq(mediasoftGrupPengguna.idToko, tokoId), eq(mediasoftGrupPengguna.namaGrup, p.data.namaGrup)))
  )[0];
  if (ada) {
    return NextResponse.json({ ok: false, pesan: "Nama grup sudah dipakai." }, { status: 409 });
  }

  await db.insert(mediasoftGrupPengguna).values({ idToko: tokoId, namaGrup: p.data.namaGrup });
  return NextResponse.json({ ok: true });
}

/** DELETE — hapus grup (hanya jika belum dipakai pengguna). */
export async function DELETE(req: NextRequest) {
  const session = await guardUbahGrup();
  if (!session) {
    return NextResponse.json(
      { ok: false, pesan: "Tidak punya izin mengelola grup." },
      { status: 403 },
    );
  }
  const tokoId = session.tokoId as number;
  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ ok: false, pesan: "id wajib diisi" }, { status: 400 });
  }

  try {
    await db
      .delete(mediasoftGrupPengguna)
      .where(and(eq(mediasoftGrupPengguna.id, id), eq(mediasoftGrupPengguna.idToko, tokoId)));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, pesan: "Grup masih dipakai hak akses/pengguna." },
      { status: 409 },
    );
  }
}
