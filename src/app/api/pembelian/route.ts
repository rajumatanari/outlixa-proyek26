import { NextRequest, NextResponse } from "next/server";
import { and, desc, eq, gte, lte, sql } from "drizzle-orm";
import { z } from "zod";
import moment from "moment-timezone";
import { db } from "@/lib/db";
import {
  mediasoftBarang,
  mediasoftHarga,
  mediasoftPembelian,
  mediasoftPembelianDetail,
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
          .insert(mediasoftPembelian)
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
            .select({ id: mediasoftBarang.id })
            .from(mediasoftBarang)
            .where(and(eq(mediasoftBarang.id, it.idBarang), eq(mediasoftBarang.idToko, tokoId)))
        )[0];
        if (!barang) throw new Error(`Barang #${it.idBarang} tidak ditemukan.`);

        const bruto = it.hargaBeli * it.qty;
        const hargaDisc = (bruto * it.disc) / 100;
        const total = bruto - hargaDisc;
        subTotal += total;
        totalQty += it.qty;

        await tx.insert(mediasoftPembelianDetail).values({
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
          .update(mediasoftBarang)
          .set({ stok: sql`${mediasoftBarang.stok} + ${it.qty}` })
          .where(and(eq(mediasoftBarang.id, it.idBarang), eq(mediasoftBarang.idToko, tokoId)));

        // Sinkron harga modal (plan.md §2.2 alur lama): upsert mediasoft_harga
        const hargaAda = (
          await tx
            .select({ id: mediasoftHarga.id })
            .from(mediasoftHarga)
            .where(and(eq(mediasoftHarga.idBarang, it.idBarang), eq(mediasoftHarga.idToko, tokoId)))
        )[0];
        if (hargaAda) {
          await tx.update(mediasoftHarga).set({ hargaModal: it.hargaBeli.toFixed(2) }).where(eq(mediasoftHarga.id, hargaAda.id));
        } else {
          await tx.insert(mediasoftHarga).values({
            idToko: tokoId,
            idBarang: it.idBarang,
            hargaBarang: "0",
            potongan: 0,
            hargaModal: it.hargaBeli.toFixed(2),
          });
        }
      }

      await tx
        .update(mediasoftPembelian)
        .set({
          totalQty,
          subTotal: subTotal.toFixed(2),
          yangDibayar: subTotal.toFixed(2),
        })
        .where(eq(mediasoftPembelian.id, header.id));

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

  const kondisi = [eq(mediasoftPembelian.idToko, g.tokoId!)];
  if (dari) kondisi.push(gte(mediasoftPembelian.tglWktTransaksi, new Date(`${dari}T00:00:00Z`)));
  if (sampai) kondisi.push(lte(mediasoftPembelian.tglWktTransaksi, new Date(`${sampai}T23:59:59Z`)));

  const rows = await db
    .select()
    .from(mediasoftPembelian)
    .where(and(...kondisi))
    .orderBy(desc(mediasoftPembelian.id))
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
          .from(mediasoftPembelian)
          .where(and(eq(mediasoftPembelian.id, id), eq(mediasoftPembelian.idToko, tokoId)))
      )[0];
      if (!header) throw new Error("Transaksi tidak ditemukan.");

      const details = await tx
        .select()
        .from(mediasoftPembelianDetail)
        .where(eq(mediasoftPembelianDetail.idPembelian, id));

      for (const d of details) {
        await tx
          .update(mediasoftBarang)
          .set({ stok: sql`${mediasoftBarang.stok} - ${d.qty}` })
          .where(and(eq(mediasoftBarang.id, d.idBarang), eq(mediasoftBarang.idToko, tokoId)));
      }
      await tx.delete(mediasoftPembelian).where(eq(mediasoftPembelian.id, id));
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    const pesan = err instanceof Error ? err.message : "Gagal menghapus transaksi.";
    return NextResponse.json({ ok: false, pesan }, { status: 400 });
  }
}
