import { NextRequest, NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { saasMenu } from "@/drizzle/schema";
import { getSession } from "@/lib/auth";
import { cekIzin } from "@/lib/menu";

async function guardUbah() {
  const session = await getSession();
  if (!session || session.role !== "TOKO" || !session.tokoId) {
    return { error: NextResponse.json({ ok: false, pesan: "Belum login" }, { status: 401 }) };
  }
  const boleh = await cekIzin(session.tokoId!, session.grup, "nav_menu", "ubah");
  if (!boleh) {
    return { error: NextResponse.json({ ok: false, pesan: "Tidak punya izin ubah menu" }, { status: 403 }) };
  }
  return { session };
}

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "TOKO") {
    return NextResponse.json({ ok: false, pesan: "Belum login" }, { status: 401 });
  }
  const rows = await db
    .select()
    .from(saasMenu)
    .orderBy(asc(saasMenu.urutan), asc(saasMenu.id));
  return NextResponse.json({ ok: true, data: rows });
}

const patchSchema = z.object({
  id: z.number().int().positive(),
  label: z.string().trim().min(1).max(100),
  ikon: z.string().trim().min(1).max(60),
  url: z.string().trim().max(120).nullable(),
  parentId: z.number().int().positive().nullable(),
  aktif: z.boolean(),
});

export async function PATCH(req: NextRequest) {
  const g = await guardUbah();
  if (g.error) return g.error;
  try {
    const body = await req.json();
    const p = patchSchema.safeParse(body);
    if (!p.success) {
      return NextResponse.json(
        { ok: false, pesan: p.error.issues[0]?.message ?? "Data tidak valid" },
        { status: 400 },
      );
    }
    const { id, ...fields } = p.data;

    // Cegah parent mengarah ke dirinya / ke anaknya sendiri
    if (fields.parentId === id) {
      return NextResponse.json(
        { ok: false, pesan: "Menu induk tidak boleh dirinya sendiri." },
        { status: 400 },
      );
    }

    await db.update(saasMenu).set(fields).where(eq(saasMenu.id, id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("menu PATCH:", err);
    return NextResponse.json({ ok: false, pesan: "Gagal menyimpan menu." }, { status: 500 });
  }
}
