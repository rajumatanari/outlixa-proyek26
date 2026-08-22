import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { saasLogAktivitas } from "@/drizzle/schema";
import { getSession } from "@/lib/auth";

/** GET — log aktivitas platform (Fase 6.8). */
export async function GET() {
  const session = await getSession();
  if (session?.role !== "PLATFORM") {
    return NextResponse.json({ ok: false, pesan: "Akses platform ditolak." }, { status: 403 });
  }
  const rows = await db
    .select()
    .from(saasLogAktivitas)
    .orderBy(desc(saasLogAktivitas.id))
    .limit(200);
  return NextResponse.json({ ok: true, data: rows });
}
