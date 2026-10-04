import { NextRequest, NextResponse } from "next/server";
import { desc, eq, sql } from "drizzle-orm";
import moment from "moment-timezone";
import { db } from "@/lib/db";
import {
  mediasoftPengguna,
  saasInvoice,
  saasLangganan,
  saasToko,
} from "@/drizzle/schema";
import { getSession } from "@/lib/auth";
import { envPublik, envServer } from "@/config/env";
import { buatInvoice, catatLog } from "@/lib/services/billing";

const TZ = envPublik.NEXT_PUBLIC_TIMEZONE;

/**
 * Cron harian (Fase 6.3). Dipanggil Windows Task Scheduler / cron eksternal:
 *   curl -H "x-cron-secret: $CRON_SECRET" http://localhost:3000/api/cron/kedaluwarsa
 * Juga bisa dipicu manual oleh PLATFORM_SUPERADMIN.
 *
 * Aksi:
 * 1. Langganan AKTIF yang tglBerakhir < hari ini → JATUH_TEMPO
 * 2. JATUH_TEMPO lewat >7 hari → EXPIRED
 * 3. Auto-generate invoice periode berjalan utk toko AKTIF/JATUH_TEMPO
 */
async function jalankanCron() {
  const hariIni = moment.tz(TZ).format("YYYY-MM-DD");
  const batasExpired = moment.tz(TZ).subtract(7, "days").format("YYYY-MM-DD");
  const hasil = {
    jatuhTempo: [] as string[],
    expired: [] as string[],
    invoiceDibuat: [] as Array<{ tokoId: number; nomor?: string; error?: string }>,
  };

  // 1 & 2 — kedaluwarsa langganan
  await db
    .update(saasLangganan)
    .set({ status: "JATUH_TEMPO" })
    .where(sql`status = 'AKTIF' and tgl_berakhir < ${hariIni}`);

  const yangLewat = await db
    .select({ id: saasLangganan.id, idToko: saasLangganan.idToko })
    .from(saasLangganan)
    .where(sql`status = 'JATUH_TEMPO' and tgl_berakhir < ${batasExpired}`);
  for (const l of yangLewat) {
    await db.update(saasLangganan).set({ status: "EXPIRED" }).where(eq(saasLangganan.id, l.id));
    hasil.expired.push(String(l.idToko));
  }

  // 3 — auto invoice periode berjalan untuk toko aktif/jatuh tempo
  const tokoAktif = await db
    .select({ id: saasToko.id })
    .from(saasToko)
    .where(eq(saasToko.status, "AKTIF"));
  const jatuhTempoToko = await db
    .select({ id: saasToko.id })
    .from(saasToko)
    .where(eq(saasToko.status, "AKTIF"));
  void jatuhTempoToko;

  const periode = moment.tz(TZ).format("YYYY-MM");
  for (const t of tokoAktif) {
    try {
      const r = await buatInvoice(t.id, periode);
      if (!r.sudahAda) hasil.invoiceDibuat.push({ tokoId: t.id, nomor: r.nomorInvoice });
    } catch (e) {
      hasil.invoiceDibuat.push({ tokoId: t.id, error: e instanceof Error ? e.message : "?" });
    }
  }

  return hasil;
}

export async function POST(req: NextRequest) {
  const secret = envServer().CRON_SECRET;
  if (secret && req.headers.get("x-cron-secret") === secret) {
    const hasil = await jalankanCron();
    return NextResponse.json({ ok: true, data: hasil });
  }

  // Fallback: superadmin platform memicu manual
  const session = await getSession();
  if (session?.role !== "PLATFORM") {
    return NextResponse.json(
      { ok: false, pesan: "Butuh header x-cron-secret atau login platform." },
      { status: 403 },
    );
  }
  const hasil = await jalankanCron();
  await catatLog(session.email ?? "platform", "CRON_MANUAL", hasil);
  return NextResponse.json({ ok: true, data: hasil });
}

export async function GET(req: NextRequest) {
  return POST(req);
}
