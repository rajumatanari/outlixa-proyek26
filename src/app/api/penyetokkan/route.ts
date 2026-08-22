import { NextRequest, NextResponse } from "next/server";
import { and, desc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import moment from "moment-timezone";
import { db } from "@/lib/db";
import {
  mediasoftBarang,
  mediasoftPenyetokkan,
  mediasoftPenyetokkanDetail,
} from "@/drizzle/schema";
import { guardAksi, guardBaca } from "@/lib/api-guard";
import { nextKode } from "@/lib/kode-generator";

const MENU = "nav_barang"; // penyetokan bagian dari pengelolaan barang

const bodySchema = z.object({
  items: z
    .array(z.object({ idBarang: z.number().int().positive(), qty: z.number().int().positive() }))
    .min(1, "Minimal satu item penyetokan"),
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

  try {
    const hasil = await db.transaction(async (tx) => {
      const now = moment.tz("Asia/Jakarta").toDate();
      const kd = await nextKode("nyetok", tokoId);

      const [header] = (
        await tx
          .insert(mediasoftPenyetokkan)
          .values({
            idToko: tokoId,
            kdPenyetokkan: kd,
            tglWktNyetok: now,
            usernameNyetok: g.grup,
          })
          .$returningId()
      ) as Array<{ id: number }>;

      let totalInputan = 0;
      for (const it of p.data.items) {
        const barang = (
          await tx
            .select({ stok: mediasoftBarang.stok })
            .from(mediasoftBarang)
            .where(and(eq(mediasoftBarang.id, it.idBarang), eq(mediasoftBarang.idToko, tokoId)))
        )[0];
        if (!barang) throw new Error(`Barang #${it.idBarang} tidak ditemukan.`);

        const tersisa = barang.stok;
        const totalStok = tersisa + it.qty;

        await tx.insert(mediasoftPenyetokkanDetail).values({
          idToko: tokoId,
          idPenyetokkan: header.id,
          kdPenyetokkan: kd,
          idBarang: it.idBarang,
          qty: it.qty,
          stokTersisa: tersisa,
          totalStok,
          namaPengguna: g.grup,
          tglWktInput: now,
        });

        await tx
          .update(mediasoftBarang)
          .set({ stok: totalStok })
          .where(and(eq(mediasoftBarang.id, it.idBarang), eq(mediasoftBarang.idToko, tokoId)));

        totalInputan += it.qty;
      }

      await tx
        .update(mediasoftPenyetokkan)
        .set({ totalInputanNyetok: totalInputan })
        .where(eq(mediasoftPenyetokkan.id, header.id));

      return { kode: kd, totalInputan };
    });
    return NextResponse.json({ ok: true, data: hasil });
  } catch (err) {
    const pesan = err instanceof Error ? err.message : "Gagal menyimpan penyetokan.";
    return NextResponse.json({ ok: false, pesan }, { status: 400 });
  }
}

export async function GET() {
  const g = await guardBaca();
  if (g.error) return g.error;
  const rows = await db
    .select()
    .from(mediasoftPenyetokkan)
    .where(eq(mediasoftPenyetokkan.idToko, g.tokoId!))
    .orderBy(desc(mediasoftPenyetokkan.id))
    .limit(100);
  return NextResponse.json({ ok: true, data: rows });
}
