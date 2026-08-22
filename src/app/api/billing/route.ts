import { NextRequest, NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  mediasoftIdentitas,
  saasInvoice,
  saasLangganan,
  saasPaket,
  saasRekening,
  saasToko,
} from "@/drizzle/schema";
import { getSession } from "@/lib/auth";
import { cekIzin } from "@/lib/menu";
import { cekLangganan } from "@/lib/tenant";
import { simpanFileUpload } from "@/lib/upload";

/** GET — data lengkap halaman billing toko. */
export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "TOKO" || !session.tokoId) {
    return NextResponse.json({ ok: false, pesan: "Belum login." }, { status: 401 });
  }
  const tokoId = session.tokoId as number;
  const boleh = await cekIzin(tokoId, session.grup, "nav_billing", "tampil");
  if (!boleh && session.grup !== "Developer") {
    return NextResponse.json({ ok: false, pesan: "Tidak punya akses billing." }, { status: 403 });
  }

  const [invoices, rekeningAktif, langganan, identitas] = await Promise.all([
    db
      .select()
      .from(saasInvoice)
      .where(eq(saasInvoice.idToko, tokoId))
      .orderBy(desc(saasInvoice.dibuatPada)),
    db.select().from(saasRekening).where(eq(saasRekening.isActive, true)),
    cekLangganan(tokoId),
    db.select().from(mediasoftIdentitas).where(eq(mediasoftIdentitas.idToko, tokoId)),
  ]);

  return NextResponse.json({
    ok: true,
    data: {
      langganan,
      invoices: invoices.map((i) => ({
        ...i,
        buktiUrl: i.buktiBayaran ? `/api/file/${i.buktiBayaran}` : null,
      })),
      rekening: rekeningAktif,
      identitas: identitas[0] ?? null,
      toko: (await db.select().from(saasToko).where(eq(saasToko.id, tokoId)))[0] ?? null,
      paketTerakhir: (
        await db
          .select({ p: saasPaket })
          .from(saasLangganan)
          .innerJoin(saasPaket, eq(saasLangganan.idPaket, saasPaket.id))
          .where(eq(saasLangganan.idToko, tokoId))
          .orderBy(desc(saasLangganan.tglBerakhir))
          .limit(1)
      )[0]?.p ?? null,
    },
  });
}

/** POST — upload bukti bayar invoice (multipart). */
export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "TOKO" || !session.tokoId) {
    return NextResponse.json({ ok: false, pesan: "Belum login." }, { status: 401 });
  }
  const tokoId = session.tokoId as number;

  try {
    const fd = await req.formData();
    const idInvoice = Number(fd.get("idInvoice"));
    const metode = String(fd.get("metodePembayaran") ?? "TRANSFER");
    const file = fd.get("bukti");

    if (!idInvoice) {
      return NextResponse.json({ ok: false, pesan: "idInvoice wajib diisi." }, { status: 400 });
    }
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        { ok: false, pesan: "Bukti transfer wajib dilampirkan." },
        { status: 400 },
      );
    }

    // Invoice milik toko & masih bisa dibayar
    const inv = (
      await db
        .select()
        .from(saasInvoice)
        .where(and(eq(saasInvoice.id, idInvoice), eq(saasInvoice.idToko, tokoId)))
    )[0];
    if (!inv) {
      return NextResponse.json({ ok: false, pesan: "Invoice tidak ditemukan." }, { status: 404 });
    }
    if (inv.status === "PAID" || inv.status === "DIBATALKAN") {
      return NextResponse.json(
        { ok: false, pesan: `Invoice berstatus ${inv.status}, tidak bisa dibayar.` },
        { status: 409 },
      );
    }

    const pathRelatif = await simpanFileUpload(
      "bukti-bayar",
      file,
      `${inv.nomorInvoice.replace(/[^a-zA-Z0-9-]/g, "")}`,
    );
    if (!pathRelatif) {
      return NextResponse.json(
        { ok: false, pesan: "Bukti harus jpg/png/webp/pdf maksimal 3 MB." },
        { status: 400 },
      );
    }

    await db
      .update(saasInvoice)
      .set({
        buktiBayaran: pathRelatif,
        metodePembayaran: metode,
        status: "MENUNGGU_VERIFIKASI",
        catatan: null,
      })
      .where(eq(saasInvoice.id, idInvoice));

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("billing bukti POST:", err);
    return NextResponse.json(
      { ok: false, pesan: "Gagal mengunggah bukti pembayaran." },
      { status: 500 },
    );
  }
}
