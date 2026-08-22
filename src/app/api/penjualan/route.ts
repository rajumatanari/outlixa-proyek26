import { NextRequest, NextResponse } from "next/server";
import { and, desc, eq, gte, lte, sql } from "drizzle-orm";
import { z } from "zod";
import moment from "moment-timezone";
import { db } from "@/lib/db";
import {
  mediasoftBarang,
  mediasoftHarga,
  mediasoftPenjualan,
  mediasoftPenjualanDetail,
} from "@/drizzle/schema";
import { guardAksi, guardBaca } from "@/lib/api-guard";
import { nextKode } from "@/lib/kode-generator";

const MENU = "nav_penjualan";

/* ---------- POST: simpan transaksi penjualan (kasir) ---------- */

const itemSchema = z.object({
  idBarang: z.number().int().positive(),
  qty: z.number().int().positive(),
  disc: z.number().int().min(0).max(100).default(0),
});

const bodySchema = z.object({
  items: z.array(itemSchema).min(1, "Keranjang masih kosong"),
  yangDibayar: z.number().min(0),
  jenisPembayaran: z.enum(["TUNAI", "QRIS", "TRANSFER", "DEBIT"]).default("TUNAI"),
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
  const { items, yangDibayar, jenisPembayaran, deskripsi } = p.data;

  try {
    const hasil = await db.transaction(async (tx) => {
      // Ambil harga aktif & stok tiap barang (ter-scope toko)
      const potonganHarga = new Map<number, { harga: number; stok: number; nama: string }>();
      for (const it of items) {
        const row = (
          await tx
            .select({
              id: mediasoftBarang.id,
              nama: mediasoftBarang.namaBarang,
              stok: mediasoftBarang.stok,
              harga: mediasoftHarga.hargaBarang,
            })
            .from(mediasoftBarang)
            .leftJoin(
              mediasoftHarga,
              and(eq(mediasoftHarga.idBarang, mediasoftBarang.id), eq(mediasoftHarga.idToko, tokoId)),
            )
            .where(and(eq(mediasoftBarang.id, it.idBarang), eq(mediasoftBarang.idToko, tokoId)))
        )[0];
        if (!row) throw new Error(`Barang #${it.idBarang} tidak ditemukan.`);
        const harga = parseFloat(row.harga ?? "0");
        if ((potonganHarga.get(it.idBarang)?.stok ?? row.stok) < it.qty && !potonganHarga.has(it.idBarang)) {
          // cek agregat nanti; simpan dulu
        }
        potonganHarga.set(it.idBarang, { harga, stok: row.stok, nama: row.nama });
      }

      // Validasi stok agregat per barang
      const kebutuhan = new Map<number, number>();
      for (const it of items) {
        kebutuhan.set(it.idBarang, (kebutuhan.get(it.idBarang) ?? 0) + it.qty);
      }
      for (const [idB, qtyTotal] of kebutuhan) {
        const info = potonganHarga.get(idB)!;
        if (info.stok < qtyTotal) {
          throw new Error(`Stok "${info.nama}" tidak cukup (tersedia ${info.stok}, butuh ${qtyTotal}).`);
        }
      }

      // Hitung detail + total
      let subTotal = 0;
      let totalQty = 0;
      const now = moment.tz("Asia/Jakarta").toDate();
      const kd = await nextKode("jual", tokoId);

      const [header] = (
        await tx
          .insert(mediasoftPenjualan)
          .values({
            idToko: tokoId,
            kdTansaksiJual: kd,
            tglWktTransaksi: now,
            deskripsi: deskripsi || null,
            usernameTransaksi: g.grup,
            jenisPembayaran,
            yangDibayar: yangDibayar.toFixed(2),
          })
          .$returningId()
      ) as Array<{ id: number }>;

      for (const it of items) {
        const info = potonganHarga.get(it.idBarang)!;
        const bruto = info.harga * it.qty;
        const hargaDisc = (bruto * it.disc) / 100;
        const total = bruto - hargaDisc;
        subTotal += total;
        totalQty += it.qty;

        await tx.insert(mediasoftPenjualanDetail).values({
          idToko: tokoId,
          idPenjualan: header.id,
          kdTansaksiJual: kd,
          idBarang: it.idBarang,
          hargaModal: "0",
          hargaJual: info.harga.toFixed(2),
          qty: it.qty,
          disc: it.disc,
          hargaDisc: hargaDisc.toFixed(2),
          totalHargaJual: total.toFixed(2),
          namaPengguna: g.grup,
          tglWaktuInput: now,
        });

        await tx
          .update(mediasoftBarang)
          .set({ stok: sql`${mediasoftBarang.stok} - ${it.qty}` })
          .where(and(eq(mediasoftBarang.id, it.idBarang), eq(mediasoftBarang.idToko, tokoId)));
      }

      const kembalian = Math.max(yangDibayar - subTotal, 0);
      await tx
        .update(mediasoftPenjualan)
        .set({
          totalQty,
          subTotal: subTotal.toFixed(2),
          kembalian: kembalian.toFixed(2),
        })
        .where(eq(mediasoftPenjualan.id, header.id));

      return { kode: kd, subTotal, kembalian };
    });

    return NextResponse.json({ ok: true, data: hasil });
  } catch (err) {
    const pesan = err instanceof Error ? err.message : "Gagal menyimpan penjualan.";
    console.error("penjualan POST:", err);
    return NextResponse.json({ ok: false, pesan }, { status: 400 });
  }
}

/* ---------- GET: riwayat penjualan (filter tanggal) ---------- */

export async function GET(req: NextRequest) {
  const g = await guardBaca();
  if (g.error) return g.error;
  const dari = req.nextUrl.searchParams.get("dari");
  const sampai = req.nextUrl.searchParams.get("sampai");

  const kondisi = [eq(mediasoftPenjualan.idToko, g.tokoId!)];
  if (dari) kondisi.push(gte(mediasoftPenjualan.tglWktTransaksi, new Date(`${dari}T00:00:00Z`)));
  if (sampai) kondisi.push(lte(mediasoftPenjualan.tglWktTransaksi, new Date(`${sampai}T23:59:59Z`)));

  const rows = await db
    .select()
    .from(mediasoftPenjualan)
    .where(and(...kondisi))
    .orderBy(desc(mediasoftPenjualan.id))
    .limit(200);
  return NextResponse.json({ ok: true, data: rows });
}

/* ---------- DELETE: hapus transaksi + rollback stok ---------- */

export async function DELETE(req: NextRequest) {
  const g = await guardAksi("nav_hapus_penjualan", "hapus");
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
          .from(mediasoftPenjualan)
          .where(and(eq(mediasoftPenjualan.id, id), eq(mediasoftPenjualan.idToko, tokoId)))
      )[0];
      if (!header) throw new Error("Transaksi tidak ditemukan.");

      const details = await tx
        .select()
        .from(mediasoftPenjualanDetail)
        .where(eq(mediasoftPenjualanDetail.idPenjualan, id));

      // Kembalikan stok
      for (const d of details) {
        await tx
          .update(mediasoftBarang)
          .set({ stok: sql`${mediasoftBarang.stok} + ${d.qty}` })
          .where(and(eq(mediasoftBarang.id, d.idBarang), eq(mediasoftBarang.idToko, tokoId)));
      }
      await tx.delete(mediasoftPenjualan).where(eq(mediasoftPenjualan.id, id));
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    const pesan = err instanceof Error ? err.message : "Gagal menghapus transaksi.";
    return NextResponse.json({ ok: false, pesan }, { status: 400 });
  }
}
