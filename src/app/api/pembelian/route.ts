import { NextRequest, NextResponse } from "next/server";
import { and, desc, eq, gte, lte, sql } from "drizzle-orm";
import { z } from "zod";
import moment from "moment-timezone";
import { db } from "@/lib/db";
import {
  outlixaBarang,
  outlixaHarga,
  outlixaPembelian,
  outlixaPembelianDetail,
} from "@/drizzle/schema";
import { guardAksi, guardBaca } from "@/lib/api-guard";
import { nextKode } from "@/lib/kode-generator";

const MENU = "nav_pembelian";

const itemSchema = z.object({
  idBarang: z.number().int().positive(),
  qty: z.number().int().positive(),
  hargaBeli: z.number().min(0),
  disc: z.number().int().min(0).max(100).default(0),
});

const bodySchema = z.object({
  idSuplier: z.number().int().positive().nullable().optional(),
  items: z.array(itemSchema).min(1, "Minimal satu item pembelian"),
  deskripsi: z.string().trim().max(255).or(z.literal("")).optional(),
});

export async function POST(req: NextRequest) {
  const g = await guardAksi(MENU, "simpan");
  if (g.error) return g.error;
  const tokoId = g.tokoId!;

  const p = bodySchema.safeParse(await req.json());
  if (!p.success) {
    return NextResponse.json(
      { ok: false, pesan: p.error.issues[0]?.message ?? "Data tidak valid" },
      { status: 400 },
    );
  }
  const { idSuplier, items, deskripsi } = p.data;

  try {
    const hasil = await db.transaction(async (tx) => {
      const now = moment.tz("Asia/Jakarta").toDate();
      const kd = await nextKode("beli", tokoId);
      let subTotal = 0;
      let totalQty = 0;

      const [header] = (
        await tx
          .insert(outlixaPembelian)
          .values({
            idToko: tokoId,
            kdTansaksiBeli: kd,
            tglWktTransaksi: now,
            deskripsi: deskripsi || null,
            idSuplier: idSuplier ?? null,
            usernameTransaksi: g.grup,
          })
          .$returningId()
      ) as Array<{ id: number }>;

      for (const it of items) {
        const barang = (
          await tx
            .select({ id: outlixaBarang.id })
            .from(outlixaBarang)
            .where(and(eq(outlixaBarang.id, it.idBarang), eq(outlixaBarang.idToko, tokoId)))
        )[0];
        if (!barang) throw new Error(`Barang #${it.idBarang} tidak ditemukan.`);

        const bruto = it.hargaBeli * it.qty;
        const hargaDisc = (bruto * it.disc) / 100;
        const total = bruto - hargaDisc;
        subTotal += total;
        totalQty += it.qty;

        await tx.insert(outlixaPembelianDetail).values({
          idToko: tokoId,
          idPembelian: header.id,
          kdTansaksiBeli: kd,
          idBarang: it.idBarang,
          hargaBeli: it.hargaBeli.toFixed(2),
          qty: it.qty,
          disc: it.disc,
          hargaDisc: hargaDisc.toFixed(2),
          totalHargaBeli: total.toFixed(2),
          namaPengguna: g.grup,
          tglWaktuInput: now,
        });

        // Stok bertambah otomatis (alur sistem lama)
        await tx
          .update(outlixaBarang)
          .set({ stok: sql`${outlixaBarang.stok} + ${it.qty}` })
          .where(and(eq(outlixaBarang.id, it.idBarang), eq(outlixaBarang.idToko, tokoId)));

        // Sinkron harga modal (plan.md §2.2 alur lama): upsert outlixa_harga
        const hargaAda = (
          await tx
            .select({ id: outlixaHarga.id })
            .from(outlixaHarga)
            .where(and(eq(outlixaHarga.idBarang, it.idBarang), eq(outlixaHarga.idToko, tokoId)))
        )[0];
        if (hargaAda) {
          await tx.update(outlixaHarga).set({ hargaModal: it.hargaBeli.toFixed(2) }).where(eq(outlixaHarga.id, hargaAda.id));
        } else {
          await tx.insert(outlixaHarga).values({
            idToko: tokoId,
            idBarang: it.idBarang,
            hargaBarang: "0",
            potongan: 0,
            hargaModal: it.hargaBeli.toFixed(2),
          });
        }
      }

      await tx
        .update(outlixaPembelian)
        .set({
          totalQty,
          subTotal: subTotal.toFixed(2),
          yangDibayar: subTotal.toFixed(2),
        })
        .where(eq(outlixaPembelian.id, header.id));

      return { kode: kd, subTotal };
    });

    // Flag agar frontend menyarankan review Setting Harga (alur lama §2.2)
    return NextResponse.json({ ok: true, data: hasil, saranReviewHarga: true });
  } catch (err) {
    const pesan = err instanceof Error ? err.message : "Gagal menyimpan pembelian.";
    console.error("pembelian POST:", err);
    return NextResponse.json({ ok: false, pesan }, { status: 400 });
  }
}

export async function GET(req: NextRequest) {
  const g = await guardBaca();
  if (g.error) return g.error;
  const dari = req.nextUrl.searchParams.get("dari");
  const sampai = req.nextUrl.searchParams.get("sampai");

  const kondisi = [eq(outlixaPembelian.idToko, g.tokoId!)];
  if (dari) kondisi.push(gte(outlixaPembelian.tglWktTransaksi, new Date(`${dari}T00:00:00Z`)));
  if (sampai) kondisi.push(lte(outlixaPembelian.tglWktTransaksi, new Date(`${sampai}T23:59:59Z`)));

  const rows = await db
    .select()
    .from(outlixaPembelian)
    .where(and(...kondisi))
    .orderBy(desc(outlixaPembelian.id))
    .limit(200);
  return NextResponse.json({ ok: true, data: rows });
}

export async function DELETE(req: NextRequest) {
  const g = await guardAksi("nav_hapus_pembelian", "hapus");
  if (g.error) return g.error;
  const tokoId = g.tokoId!;
  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ ok: false, pesan: "id wajib diisi" }, { status: 400 });
  }

  try {
    await db.transaction(async (tx) => {
      const header = (
        await tx
          .select()
          .from(outlixaPembelian)
          .where(and(eq(outlixaPembelian.id, id), eq(outlixaPembelian.idToko, tokoId)))
      )[0];
      if (!header) throw new Error("Transaksi tidak ditemukan.");

      const details = await tx
        .select()
        .from(outlixaPembelianDetail)
        .where(eq(outlixaPembelianDetail.idPembelian, id));

      for (const d of details) {
        await tx
          .update(outlixaBarang)
          .set({ stok: sql`${outlixaBarang.stok} - ${d.qty}` })
          .where(and(eq(outlixaBarang.id, d.idBarang), eq(outlixaBarang.idToko, tokoId)));
      }
      await tx.delete(outlixaPembelian).where(eq(outlixaPembelian.id, id));
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    const pesan = err instanceof Error ? err.message : "Gagal menghapus transaksi.";
    return NextResponse.json({ ok: false, pesan }, { status: 400 });
  }
}
