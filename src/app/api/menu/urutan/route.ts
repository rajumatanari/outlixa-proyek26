import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { saasMenu } from "@/drizzle/schema";
import { getSession } from "@/lib/auth";
import { cekIzin } from "@/lib/menu";

const urutanSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.number().int().positive(),
        urutan: z.number().int().min(0),
        parentId: z.number().int().positive().nullable(),
      }),
    )
    .min(1),
});

/** Simpan hasil sortir drag & drop menu. */
export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "TOKO" || !session.tokoId) {
    return NextResponse.json({ ok: false, pesan: "Belum login" }, { status: 401 });
  }
  const boleh = await cekIzin(session.tokoId, session.grup, "nav_menu", "ubah");
  if (!boleh) {
    return NextResponse.json(
      { ok: false, pesan: "Tidak punya izin ubah menu" },
      { status: 403 },
    );
  }
  try {
    const p = urutanSchema.safeParse(await req.json());
    if (!p.success) {
      return NextResponse.json({ ok: false, pesan: "Data tidak valid" }, { status: 400 });
    }
    for (const item of p.data.items) {
      await db
        .update(saasMenu)
        .set({ urutan: item.urutan, parentId: item.parentId })
        .where(eq(saasMenu.id, item.id));
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("menu/urutan POST:", err);
    return NextResponse.json({ ok: false, pesan: "Gagal menyimpan urutan." }, { status: 500 });
  }
}
