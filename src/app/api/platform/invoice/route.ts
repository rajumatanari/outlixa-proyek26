import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import moment from "moment-timezone";
import { db } from "@/lib/db";
import { saasInvoice, saasToko } from "@/drizzle/schema";
import { getSession } from "@/lib/auth";
import {
  buatInvoice,
  catatLog,
  perpanjangLangganan,
} from "@/lib/services/billing";

async function guardPlatform() {
  const session = await getSession();
  return session?.role === "PLATFORM" ? session : null;
}

/** GET — semua invoice + nama toko. */
export async function GET(req: NextRequest) {
  const session = await guardPlatform();
  if (!session) {
    return NextResponse.json({ ok: false, pesan: "Akses platform ditolak." }, { status: 403 });
  }
  const status = req.nextUrl.searchParams.get("status");

  const rows = status
    ? await db
        .select()
        .from(saasInvoice)
        .where(eq(saasInvoice.status, status as "UNPAID"))
        .orderBy(desc(saasInvoice.id))
    : await db.select().from(saasInvoice).orderBy(desc(saasInvoice.id));

  const tokoRows = await db.select({ id: saasToko.id, slug: saasToko.slug, nama: saasToko.namaToko }).from(saasToko);
  const tokoMap = new Map(tokoRows.map((t) => [t.id, t]));

  return NextResponse.json({
    ok: true,
    data: rows.map((i) => ({
      ...i,
      buktiUrl: i.buktiBayaran ? `/api/file/${i.buktiBayaran}` : null,
      toko: tokoMap.get(i.idToko) ?? null,
    })),
  });
}

const aksiSchema = z.discriminatedUnion("aksi", [
  z.object({
    aksi: z.literal("generate"),
    idToko: z.number().int().positive(),
    periode: z.string().regex(/^\d{4}-\d{2}$/, "Format periode YYYY-MM"),
  }),
  z.object({
    aksi: z.literal("verifikasi"),
    idInvoice: z.number().int().positive(),
  }),
  z.object({
    aksi: z.literal("tolak"),
    idInvoice: z.number().int().positive(),
    alasan: z.string().trim().min(3, "Alasan wajib diisi"),
  }),
  z.object({
    aksi: z.literal("batalkan"),
    idInvoice: z.number().int().positive(),
  }),
]);

export async function PATCH(req: NextRequest) {
  const session = await guardPlatform();
  if (!session) {
    return NextResponse.json({ ok: false, pesan: "Akses platform ditolak." }, { status: 403 });
  }
  const actor = session.email ?? "platform";

  try {
    const p = aksiSchema.safeParse(await req.json());
    if (!p.success) {
      return NextResponse.json(
        { ok: false, pesan: p.error.issues[0]?.message ?? "Data tidak valid" },
        { status: 400 },
      );
    }

    /* ---- Generate invoice manual ---- */
    if (p.data.aksi === "generate") {
      const hasil = await buatInvoice(p.data.idToko, p.data.periode);
      await catatLog(actor, "INVOICE_GENERATE", { ...hasil, periode: p.data.periode }, p.data.idToko);
      if (hasil.sudahAda) {
        return NextResponse.json(
          { ok: true, pesan: `Invoice ${hasil.nomorInvoice} untuk periode itu sudah ada.` },
          { status: 200 },
        );
      }
      return NextResponse.json({ ok: true, data: hasil });
    }

    const inv = (
      await db.select().from(saasInvoice).where(eq(saasInvoice.id, p.data.idInvoice))
    )[0];
    if (!inv) {
      return NextResponse.json({ ok: false, pesan: "Invoice tidak ditemukan." }, { status: 404 });
    }

    /* ---- Verifikasi: PAID + perpanjang langganan 30 hari ---- */
    if (p.data.aksi === "verifikasi") {
      if (inv.status !== "MENUNGGU_VERIFIKASI") {
        return NextResponse.json(
          { ok: false, pesan: `Invoice berstatus ${inv.status}. Hanya MENUNGGU_VERIFIKASI yang bisa diverifikasi.` },
          { status: 409 },
        );
      }
      const perpanjangan = await perpanjangLangganan(inv.idToko, 30);
      await db
        .update(saasInvoice)
        .set({
          status: "PAID",
          diverifikasiOleh: session.userId ?? null,
          verifiedAt: moment.tz("Asia/Jakarta").toDate(),
        })
        .where(eq(saasInvoice.id, inv.id));
      await catatLog(
        actor,
        "INVOICE_VERIFIKASI",
        { invoice: inv.nomorInvoice, perpanjangSampai: perpanjangan.tglBerakhirBaru },
        inv.idToko,
      );
      return NextResponse.json({ ok: true, data: perpanjangan });
    }

    /* ---- Tolak bukti bayar → kembali UNPAID ---- */
    if (p.data.aksi === "tolak") {
      if (inv.status !== "MENUNGGU_VERIFIKASI") {
        return NextResponse.json(
          { ok: false, pesan: `Invoice berstatus ${inv.status}.` },
          { status: 409 },
        );
      }
      await db
        .update(saasInvoice)
        .set({ status: "UNPAID", catatan: p.data.alasan })
        .where(eq(saasInvoice.id, inv.id));
      await catatLog(actor, "INVOICE_TOLAK", { invoice: inv.nomorInvoice, alasan: p.data.alasan }, inv.idToko);
      return NextResponse.json({ ok: true });
    }

    /* ---- Batalkan invoice ---- */
    await db.update(saasInvoice).set({ status: "DIBATALKAN" }).where(eq(saasInvoice.id, inv.id));
    await catatLog(actor, "INVOICE_BATALKAN", { invoice: inv.nomorInvoice }, inv.idToko);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("platform invoice PATCH:", err);
    const pesan = err instanceof Error ? err.message : "Gagal memproses invoice.";
    return NextResponse.json({ ok: false, pesan }, { status: 400 });
  }
}
