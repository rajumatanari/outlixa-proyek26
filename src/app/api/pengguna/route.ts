import { NextRequest, NextResponse } from "next/server";
import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";
import moment from "moment-timezone";
import { db } from "@/lib/db";
import {
  mediasoftGrupPengguna,
  mediasoftGrupPenggunaHakAkses,
  mediasoftPengguna,
} from "@/drizzle/schema";
import { guardAksi, guardBaca } from "@/lib/api-guard";
import { hashPassword } from "@/lib/auth";

const MENU = "nav_pengguna";

export async function GET() {
  const g = await guardBaca();
  if (g.error) return g.error;
  const rows = await db
    .select({
      id: mediasoftPengguna.id,
      namaPengguna: mediasoftPengguna.namaPengguna,
      email: mediasoftPengguna.email,
      namaLengkap: mediasoftPengguna.namaLengkap,
      grup: mediasoftPengguna.grup,
      statusUser: mediasoftPengguna.statusUser,
      terakhirLogin: mediasoftPengguna.terakhirLogin,
    })
    .from(mediasoftPengguna)
    .where(eq(mediasoftPengguna.idToko, g.tokoId!))
    .orderBy(asc(mediasoftPengguna.id));

  const grups = await db
    .select()
    .from(mediasoftGrupPengguna)
    .where(eq(mediasoftGrupPengguna.idToko, g.tokoId!))
    .orderBy(asc(mediasoftGrupPengguna.id));

  return NextResponse.json({ ok: true, data: rows, grups });
}

const buatSchema = z.object({
  namaPengguna: z.string().trim().min(3, "Username minimal 3 karakter").max(50),
  email: z.string().trim().email("Format email tidak valid"),
  kataSandi: z.string().min(6, "Password minimal 6 karakter"),
  namaLengkap: z.string().trim().min(3, "Nama lengkap minimal 3 karakter").max(50),
  grup: z.string().trim().min(1, "Grup wajib dipilih"),
});

export async function POST(req: NextRequest) {
  const g = await guardAksi(MENU, "simpan");
  if (g.error) return g.error;
  const tokoId = g.tokoId!;

  const p = buatSchema.safeParse(await req.json());
  if (!p.success) {
    return NextResponse.json(
      { ok: false, pesan: p.error.issues[0]?.message ?? "Data tidak valid" },
      { status: 400 },
    );
  }

  // Email global unik
  const emailAda = (
    await db.select().from(mediasoftPengguna).where(eq(mediasoftPengguna.email, p.data.email))
  )[0];
  if (emailAda) {
    return NextResponse.json(
      { ok: false, pesan: "Email sudah terdaftar di sistem." },
      { status: 409 },
    );
  }
  // Grup harus milik toko
  const grup = (
    await db
      .select()
      .from(mediasoftGrupPengguna)
      .where(and(eq(mediasoftGrupPengguna.idToko, tokoId), eq(mediasoftGrupPengguna.namaGrup, p.data.grup)))
  )[0];
  if (!grup) {
    return NextResponse.json({ ok: false, pesan: "Grup tidak ditemukan." }, { status: 400 });
  }

  try {
    await db.insert(mediasoftPengguna).values({
      idToko: tokoId,
      namaPengguna: p.data.namaPengguna,
      email: p.data.email,
      kataSandi: await hashPassword(p.data.kataSandi),
      namaLengkap: p.data.namaLengkap,
      grup: p.data.grup,
      tglWktSimpan: moment.tz("Asia/Jakarta").toDate(),
      statusUser: "Aktif",
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, pesan: "Gagal menyimpan pengguna (username mungkin sudah dipakai)." },
      { status: 409 },
    );
  }
}

const ubahSchema = z.object({
  id: z.number().int().positive(),
  namaLengkap: z.string().trim().min(3).max(50),
  grup: z.string().trim().min(1),
  statusUser: z.enum(["Aktif", "Nonaktif"]),
  kataSandiBaru: z.string().min(6).or(z.literal("")).optional(),
});

export async function PATCH(req: NextRequest) {
  const g = await guardAksi(MENU, "ubah");
  if (g.error) return g.error;
  const tokoId = g.tokoId!;

  const p = ubahSchema.safeParse(await req.json());
  if (!p.success) {
    return NextResponse.json(
      { ok: false, pesan: p.error.issues[0]?.message ?? "Data tidak valid" },
      { status: 400 },
    );
  }
  const { id, kataSandiBaru, ...fields } = p.data;

  const target = (
    await db
      .select()
      .from(mediasoftPengguna)
      .where(and(eq(mediasoftPengguna.id, id), eq(mediasoftPengguna.idToko, tokoId)))
  )[0];
  if (!target) {
    return NextResponse.json({ ok: false, pesan: "Pengguna tidak ditemukan." }, { status: 404 });
  }
  // Cegah owner menonaktifkan dirinya sendiri
  if (id === g.sessionUserId && fields.statusUser === "Nonaktif") {
    return NextResponse.json(
      { ok: false, pesan: "Tidak bisa menonaktifkan akun sendiri." },
      { status: 400 },
    );
  }

  const set: Record<string, unknown> = {
    namaLengkap: fields.namaLengkap,
    grup: fields.grup,
    statusUser: fields.statusUser,
    tglWktEdit: moment.tz("Asia/Jakarta").toDate(),
  };
  if (kataSandiBaru) set.kataSandi = await hashPassword(kataSandiBaru);

  await db.update(mediasoftPengguna).set(set).where(eq(mediasoftPengguna.id, id));
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const g = await guardAksi(MENU, "hapus");
  if (g.error) return g.error;
  const tokoId = g.tokoId!;
  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ ok: false, pesan: "id wajib diisi" }, { status: 400 });
  }
  try {
    await db
      .delete(mediasoftPengguna)
      .where(and(eq(mediasoftPengguna.id, id), eq(mediasoftPengguna.idToko, tokoId)));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, pesan: "Pengguna masih terhubung data transaksi." },
      { status: 409 },
    );
  }
}
