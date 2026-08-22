import { NextRequest, NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { saasRekening } from "@/drizzle/schema";
import { getSession } from "@/lib/auth";
import { catatLog } from "@/lib/services/billing";

async function guardPlatform() {
  const session = await getSession();
  return session?.role === "PLATFORM" ? session : null;
}

export async function GET() {
  if (!(await guardPlatform())) {
    return NextResponse.json({ ok: false, pesan: "Akses platform ditolak." }, { status: 403 });
  }
  const rows = await db.select().from(saasRekening).orderBy(asc(saasRekening.id));
  return NextResponse.json({ ok: true, data: rows });
}

const rekeningSchema = z.object({
  namaBank: z.string().trim().min(1, "Nama bank wajib diisi").max(50),
  noRekening: z.string().trim().min(1, "Nomor rekening wajib diisi").max(40),
  atasNama: z.string().trim().min(1, "Atas nama wajib diisi").max(100),
  isActive: z.boolean(),
});

export async function POST(req: NextRequest) {
  const session = await guardPlatform();
  if (!session) {
    return NextResponse.json({ ok: false, pesan: "Akses platform ditolak." }, { status: 403 });
  }
  const p = rekeningSchema.safeParse(await req.json());
  if (!p.success) {
    return NextResponse.json(
      { ok: false, pesan: p.error.issues[0]?.message ?? "Data tidak valid" },
      { status: 400 },
    );
  }
  const [baru] = await db.insert(saasRekening).values(p.data).$returningId();
  await catatLog(session.email ?? "platform", "REKENING_TAMBAH", { id: baru?.id, bank: p.data.namaBank });
  return NextResponse.json({ ok: true });
}

export async function PATCH(req: NextRequest) {
  const session = await guardPlatform();
  if (!session) {
    return NextResponse.json({ ok: false, pesan: "Akses platform ditolak." }, { status: 403 });
  }
  const schema = rekeningSchema.extend({ id: z.number().int().positive() });
  const p = schema.safeParse(await req.json());
  if (!p.success) {
    return NextResponse.json(
      { ok: false, pesan: p.error.issues[0]?.message ?? "Data tidak valid" },
      { status: 400 },
    );
  }
  const { id, ...fields } = p.data;
  await db.update(saasRekening).set(fields).where(eq(saasRekening.id, id));
  await catatLog(session.email ?? "platform", "REKENING_UBAH", { id });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const session = await guardPlatform();
  if (!session) {
    return NextResponse.json({ ok: false, pesan: "Akses platform ditolak." }, { status: 403 });
  }
  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ ok: false, pesan: "id wajib diisi" }, { status: 400 });
  }
  await db.delete(saasRekening).where(eq(saasRekening.id, id));
  await catatLog(session.email ?? "platform", "REKENING_HAPUS", { id });
  return NextResponse.json({ ok: true });
}
