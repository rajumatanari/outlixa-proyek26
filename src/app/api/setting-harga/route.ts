import { NextRequest, NextResponse } from "next/server";
import { and, asc, desc, eq } from "drizzle-orm";
import { z } from "zod";
import moment from "moment-timezone";
import { db } from "@/lib/db";
import {
  mediasoftBarang,
  mediasoftHarga,
  mediasoftHargaTemp,
  mediasoftHistoriHarga,
  mediasoftSatuan,
} from "@/drizzle/schema";
import { guardAksi, guardBaca } from "@/lib/api-guard";

const MENU = "nav_setting_harga";

/* ---------- GET: gabungan barang + harga aktif + draft ---------- */

export async function GET() {
  const g = await guardBaca();
  if (g.error) return g.error;
  const tokoId = g.tokoId!;

  const rows = await db
    .select({
      idBarang: mediasoftBarang.id,
      kdBarang: mediasoftBarang.kdBarang,
      namaBarang: mediasoftBarang.namaBarang,
      satuan: mediasoftSatuan.namaSatuan,
      hargaAktif: mediasoftHarga.hargaBarang,
      potonganAktif: mediasoftHarga.potongan,
      hargaModal: mediasoftHarga.hargaModal,
    })
    .from(mediasoftBarang)
    .leftJoin(mediasoftSatuan, eq(mediasoftBarang.kdSatuan, mediasoftSatuan.kdSatuan))
    .leftJoin(
      mediasoftHarga,
      and(eq(mediasoftHarga.idBarang, mediasoftBarang.id), eq(mediasoftHarga.idToko, tokoId)),
    )
    .where(eq(mediasoftBarang.idToko, tokoId))
    .orderBy(asc(mediasoftBarang.namaBarang));

  const drafts = await db
    .select()
    .from(mediasoftHargaTemp)
    .where(eq(mediasoftHargaTemp.idToko, tokoId))
    .orderBy(desc(mediasoftHargaTemp.tglWktSimpan));

  const draftTerbaru = new Map<number, (typeof drafts)[number]>();
  for (const d of drafts) {
    if (!draftTerbaru.has(d.idBarang)) draftTerbaru.set(d.idBarang, d);
  }

  const data = rows.map((r) => {
    const d = draftTerbaru.get(r.idBarang);
    return {
      ...r,
      draftHarga: d?.hargaBarang ?? null,
      draftPotongan: d?.potongan ?? null,
      draftOleh: d?.namaPengguna ?? null,
      draftTgl: d?.tglWktSimpan ?? null,
    };
  });

  return NextResponse.json({ ok: true, data });
}

/* ---------- PUT: simpan draft harga (hapus draft lama dulu) ---------- */

const draftSchema = z.object({
  idBarang: z.number().int().positive(),
  hargaBarang: z.number().min(0, "Harga tidak boleh negatif"),
  potongan: z.number().int().min(0, "Potongan tidak boleh negatif").max(100),
});

export async function PUT(req: NextRequest) {
  const g = await guardAksi(MENU, "ubah");
  if (g.error) return g.error;
  const tokoId = g.tokoId!;

  const p = draftSchema.safeParse(await req.json());
  if (!p.success) {
    return NextResponse.json(
      { ok: false, pesan: p.error.issues[0]?.message ?? "Data tidak valid" },
      { status: 400 },
    );
  }

  try {
    await db.transaction(async (tx) => {
      // Pola sistem lama §2.2: hapus draft lama barang tersebut lalu simpan terbaru
      await tx
        .delete(mediasoftHargaTemp)
        .where(and(eq(mediasoftHargaTemp.idToko, tokoId), eq(mediasoftHargaTemp.idBarang, p.data.idBarang)));

      // Pastikan barang milik toko
      const milik = (
        await tx
          .select({ id: mediasoftBarang.id })
          .from(mediasoftBarang)
          .where(and(eq(mediasoftBarang.id, p.data.idBarang), eq(mediasoftBarang.idToko, tokoId)))
      )[0];
      if (!milik) throw new Error("Barang tidak ditemukan.");

      // Harga modal ikut dari harga aktif saat ini (readonly di UI)
      const aktif = (
        await tx
          .select({ hargaModal: mediasoftHarga.hargaModal })
          .from(mediasoftHarga)
          .where(and(eq(mediasoftHarga.idBarang, p.data.idBarang), eq(mediasoftHarga.idToko, tokoId)))
      )[0];

      await tx.insert(mediasoftHargaTemp).values({
        idToko: tokoId,
        idBarang: p.data.idBarang,
        hargaBarang: p.data.hargaBarang.toFixed(2),
        hargaModal: aktif?.hargaModal ?? "0",
        potongan: p.data.potongan,
        namaPengguna: g.grup!,
        tglWktSimpan: moment.tz("Asia/Jakarta").toDate(),
      });
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    const pesan = err instanceof Error ? err.message : "Gagal menyimpan draft.";
    return NextResponse.json({ ok: false, pesan }, { status: 400 });
  }
}

/* ---------- PATCH: terapkan draft → harga aktif + histori ---------- */

export async function PATCH(req: NextRequest) {
  const g = await guardAksi(MENU, "ubah");
  if (g.error) return g.error;
  const tokoId = g.tokoId!;

  const schema = z.object({ idBarang: z.number().int().positive() });
  const p = schema.safeParse(await req.json());
  if (!p.success) {
    return NextResponse.json({ ok: false, pesan: "Data tidak valid" }, { status: 400 });
  }
  const idBarang = p.data.idBarang;

  try {
    await db.transaction(async (tx) => {
      // Ambil draft terbaru
      const draft = (
        await tx
          .select()
          .from(mediasoftHargaTemp)
          .where(and(eq(mediasoftHargaTemp.idToko, tokoId), eq(mediasoftHargaTemp.idBarang, idBarang)))
          .orderBy(desc(mediasoftHargaTemp.tglWktSimpan))
      )[0];
      if (!draft) throw new Error("Tidak ada draft untuk diterapkan.");

      // Upsert ke harga aktif
      const aktif = (
        await tx
          .select()
          .from(mediasoftHarga)
          .where(and(eq(mediasoftHarga.idBarang, idBarang), eq(mediasoftHarga.idToko, tokoId)))
      )[0];

      let hargaModal = "0";
      if (aktif) {
        hargaModal = aktif.hargaModal;
        await tx
          .update(mediasoftHarga)
          .set({ hargaBarang: draft.hargaBarang, potongan: draft.potongan })
          .where(eq(mediasoftHarga.id, aktif.id));
      } else {
        await tx.insert(mediasoftHarga).values({
          idToko: tokoId,
          idBarang,
          hargaBarang: draft.hargaBarang,
          potongan: draft.potongan,
          hargaModal: draft.hargaModal,
        });
        hargaModal = draft.hargaModal;
      }

      // Tulis histori penetapan (pola sistem lama)
      await tx.insert(mediasoftHistoriHarga).values({
        idToko: tokoId,
        idBarang,
        tglPenetappan: moment.tz("Asia/Jakarta").toDate(),
        hargaModal,
        hargaJual: draft.hargaBarang,
        disc: draft.potongan,
      });

      // Hapus draft setelah diterapkan
      await tx
        .delete(mediasoftHargaTemp)
        .where(and(eq(mediasoftHargaTemp.idToko, tokoId), eq(mediasoftHargaTemp.idBarang, idBarang)));
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    const pesan = err instanceof Error ? err.message : "Gagal menerapkan harga.";
    return NextResponse.json({ ok: false, pesan }, { status: 400 });
  }
}
