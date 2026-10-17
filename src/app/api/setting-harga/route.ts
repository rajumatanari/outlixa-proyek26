import { NextRequest, NextResponse } from "next/server";
import { and, asc, desc, eq } from "drizzle-orm";
import { z } from "zod";
import moment from "moment-timezone";
import { db } from "@/lib/db";
import {
  outlixaBarang,
  outlixaHarga,
  outlixaHargaTemp,
  outlixaHistoriHarga,
  outlixaSatuan,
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
      idBarang: outlixaBarang.id,
      kdBarang: outlixaBarang.kdBarang,
      namaBarang: outlixaBarang.namaBarang,
      satuan: outlixaSatuan.namaSatuan,
      hargaAktif: outlixaHarga.hargaBarang,
      potonganAktif: outlixaHarga.potongan,
      hargaModal: outlixaHarga.hargaModal,
    })
    .from(outlixaBarang)
    .leftJoin(outlixaSatuan, eq(outlixaBarang.kdSatuan, outlixaSatuan.kdSatuan))
    .leftJoin(
      outlixaHarga,
      and(eq(outlixaHarga.idBarang, outlixaBarang.id), eq(outlixaHarga.idToko, tokoId)),
    )
    .where(eq(outlixaBarang.idToko, tokoId))
    .orderBy(asc(outlixaBarang.namaBarang));

  const drafts = await db
    .select()
    .from(outlixaHargaTemp)
    .where(eq(outlixaHargaTemp.idToko, tokoId))
    .orderBy(desc(outlixaHargaTemp.tglWktSimpan));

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
        .delete(outlixaHargaTemp)
        .where(and(eq(outlixaHargaTemp.idToko, tokoId), eq(outlixaHargaTemp.idBarang, p.data.idBarang)));

      // Pastikan barang milik toko
      const milik = (
        await tx
          .select({ id: outlixaBarang.id })
          .from(outlixaBarang)
          .where(and(eq(outlixaBarang.id, p.data.idBarang), eq(outlixaBarang.idToko, tokoId)))
      )[0];
      if (!milik) throw new Error("Barang tidak ditemukan.");

      // Harga modal ikut dari harga aktif saat ini (readonly di UI)
      const aktif = (
        await tx
          .select({ hargaModal: outlixaHarga.hargaModal })
          .from(outlixaHarga)
          .where(and(eq(outlixaHarga.idBarang, p.data.idBarang), eq(outlixaHarga.idToko, tokoId)))
      )[0];

      await tx.insert(outlixaHargaTemp).values({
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
          .from(outlixaHargaTemp)
          .where(and(eq(outlixaHargaTemp.idToko, tokoId), eq(outlixaHargaTemp.idBarang, idBarang)))
          .orderBy(desc(outlixaHargaTemp.tglWktSimpan))
      )[0];
      if (!draft) throw new Error("Tidak ada draft untuk diterapkan.");

      // Upsert ke harga aktif
      const aktif = (
        await tx
          .select()
          .from(outlixaHarga)
          .where(and(eq(outlixaHarga.idBarang, idBarang), eq(outlixaHarga.idToko, tokoId)))
      )[0];

      let hargaModal = "0";
      if (aktif) {
        hargaModal = aktif.hargaModal;
        await tx
          .update(outlixaHarga)
          .set({ hargaBarang: draft.hargaBarang, potongan: draft.potongan })
          .where(eq(outlixaHarga.id, aktif.id));
      } else {
        await tx.insert(outlixaHarga).values({
          idToko: tokoId,
          idBarang,
          hargaBarang: draft.hargaBarang,
          potongan: draft.potongan,
          hargaModal: draft.hargaModal,
        });
        hargaModal = draft.hargaModal;
      }

      // Tulis histori penetapan (pola sistem lama)
      await tx.insert(outlixaHistoriHarga).values({
        idToko: tokoId,
        idBarang,
        tglPenetappan: moment.tz("Asia/Jakarta").toDate(),
        hargaModal,
        hargaJual: draft.hargaBarang,
        disc: draft.potongan,
      });

      // Hapus draft setelah diterapkan
      await tx
        .delete(outlixaHargaTemp)
        .where(and(eq(outlixaHargaTemp.idToko, tokoId), eq(outlixaHargaTemp.idBarang, idBarang)));
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    const pesan = err instanceof Error ? err.message : "Gagal menerapkan harga.";
    return NextResponse.json({ ok: false, pesan }, { status: 400 });
  }
}
