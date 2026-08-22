import { NextRequest, NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import moment from "moment-timezone";
import { db } from "@/lib/db";
import {
  mediasoftBarang,
  mediasoftHarga,
  mediasoftKategoriBarang,
  mediasoftSatuan,
} from "@/drizzle/schema";
import { guardAksi, guardBaca } from "@/lib/api-guard";
import { barangSchema } from "@/lib/validators/master";
import { nextKodeBarang } from "@/lib/kode-generator";
import { simpanFileUpload } from "@/lib/upload";

const MENU = "nav_barang";

/** Simpan foto ke upload_data/barang/ (di luar public) → path relatif utk DB. */
function simpanFoto(file: File, tokoId: number, kode: string) {
  return simpanFileUpload("barang", file, `${tokoId}-${kode}`);
}

export async function GET() {
  const g = await guardBaca();
  if (g.error) return g.error;
  const rows = await db
    .select({
      id: mediasoftBarang.id,
      kdBarang: mediasoftBarang.kdBarang,
      namaBarang: mediasoftBarang.namaBarang,
      deskripsiBarang: mediasoftBarang.deskripsiBarang,
      fotoBarang: mediasoftBarang.fotoBarang,
      stok: mediasoftBarang.stok,
      satuan: mediasoftSatuan.namaSatuan,
      kategori: mediasoftKategoriBarang.kategoriBarang,
      hargaJual: mediasoftHarga.hargaBarang,
      potongan: mediasoftHarga.potongan,
      hargaModal: mediasoftHarga.hargaModal,
    })
    .from(mediasoftBarang)
    .leftJoin(mediasoftSatuan, eq(mediasoftBarang.kdSatuan, mediasoftSatuan.kdSatuan))
    .leftJoin(
      mediasoftKategoriBarang,
      eq(mediasoftBarang.kdKategoriBarang, mediasoftKategoriBarang.kdKategoriBarang),
    )
    .leftJoin(
      mediasoftHarga,
      and(
        eq(mediasoftHarga.idBarang, mediasoftBarang.id),
        eq(mediasoftHarga.idToko, g.tokoId!),
      ),
    )
    .where(eq(mediasoftBarang.idToko, g.tokoId!))
    .orderBy(desc(mediasoftBarang.id));

  // Path relatif di DB → URL via /api/file (aman, di luar public)
  const data = rows.map((r) => ({
    ...r,
    fotoUrl: r.fotoBarang ? `/api/file/${r.fotoBarang}` : null,
  }));
  return NextResponse.json({ ok: true, data });
}

export async function POST(req: NextRequest) {
  const g = await guardAksi(MENU, "simpan");
  if (g.error) return g.error;
  try {
    const fd = await req.formData();
    const raw = {
      namaBarang: String(fd.get("namaBarang") ?? ""),
      deskripsiBarang: String(fd.get("deskripsiBarang") ?? ""),
      kdSatuan: String(fd.get("kdSatuan") ?? ""),
      kdKategoriBarang: String(fd.get("kdKategoriBarang") ?? ""),
      stokAwal: Number(fd.get("stokAwal") ?? 0),
    };
    const p = barangSchema.safeParse(raw);
    if (!p.success) {
      return NextResponse.json(
        { ok: false, pesan: p.error.issues[0]?.message ?? "Data tidak valid" },
        { status: 400 },
      );
    }

    const tokoId = g.tokoId!;
    const kode = await nextKodeBarang(tokoId);
    let fotoPath: string | null = null;
    const foto = fd.get("foto");
    if (foto instanceof File && foto.size > 0) {
      fotoPath = await simpanFoto(foto, tokoId, kode);
      if (!fotoPath) {
        return NextResponse.json(
          { ok: false, pesan: "Foto harus jpg/png/webp/pdf dan maksimal 3 MB." },
          { status: 400 },
        );
      }
    }

    const now = moment.tz("Asia/Jakarta").toDate();
    const [baru] = (
      await db
        .insert(mediasoftBarang)
        .values({
          idToko: tokoId,
          kdBarang: kode,
          namaBarang: p.data.namaBarang,
          tglWktSimpan: now,
          tglWktUbah: now,
          fotoBarang: fotoPath,
          deskripsiBarang: p.data.deskripsiBarang || null,
          stok: p.data.stokAwal,
          kdSatuan: Number(p.data.kdSatuan) || 0,
          jenisTransaksi: "INCOME",
          kdKategoriBarang: p.data.kdKategoriBarang
            ? Number(p.data.kdKategoriBarang)
            : 0,
          namaPengguna: g.grup,
        })
        .$returningId()
    ) as Array<{ id: number }>;

    // Harga awal agar modul setting-harga & transaksi langsung jalan
    await db.insert(mediasoftHarga).values({
      idToko: tokoId,
      idBarang: baru!.id,
      hargaBarang: "0",
      potongan: 0,
      hargaModal: "0",
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("barang POST:", err);
    return NextResponse.json(
      { ok: false, pesan: "Gagal menyimpan barang." },
      { status: 500 },
    );
  }
}

export async function PATCH(req: NextRequest) {
  const g = await guardAksi(MENU, "ubah");
  if (g.error) return g.error;
  try {
    const fd = await req.formData();
    const id = Number(fd.get("id"));
    if (!id) {
      return NextResponse.json({ ok: false, pesan: "id wajib diisi" }, { status: 400 });
    }

    // Pastikan barang milik toko ini
    const milik = (
      await db
        .select({ id: mediasoftBarang.id })
        .from(mediasoftBarang)
        .where(and(eq(mediasoftBarang.id, id), eq(mediasoftBarang.idToko, g.tokoId!)))
    )[0];
    if (!milik) {
      return NextResponse.json({ ok: false, pesan: "Barang tidak ditemukan." }, { status: 404 });
    }

    const update: Record<string, unknown> = {
      namaBarang: String(fd.get("namaBarang") ?? "").trim(),
      deskripsiBarang: String(fd.get("deskripsiBarang") ?? "") || null,
      kdSatuan: Number(fd.get("kdSatuan")) || 0,
      kdKategoriBarang: Number(fd.get("kdKategoriBarang")) || 0,
      tglWktUbah: moment.tz("Asia/Jakarta").toDate(),
    };
    if (!update.namaBarang) {
      return NextResponse.json(
        { ok: false, pesan: "Nama barang wajib diisi." },
        { status: 400 },
      );
    }

    const foto = fd.get("foto");
    if (foto instanceof File && foto.size > 0) {
      const kode = String(fd.get("kdBarang") ?? "");
      const fotoPath = await simpanFoto(foto, g.tokoId!, kode || String(id));
      if (!fotoPath) {
        return NextResponse.json(
          { ok: false, pesan: "Foto harus jpg/png/webp/pdf dan maksimal 3 MB." },
          { status: 400 },
        );
      }
      update.fotoBarang = fotoPath;
    }

    await db.update(mediasoftBarang).set(update).where(eq(mediasoftBarang.id, id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("barang PATCH:", err);
    return NextResponse.json(
      { ok: false, pesan: "Gagal memperbarui barang." },
      { status: 500 },
    );
  }
}

export async function DELETE(req: NextRequest) {
  const g = await guardAksi(MENU, "hapus");
  if (g.error) return g.error;
  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ ok: false, pesan: "id wajib diisi" }, { status: 400 });
  }
  try {
    await db.delete(mediasoftBarang).where(eq(mediasoftBarang.id, id));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, pesan: "Barang sudah dipakai dalam transaksi, tidak bisa dihapus." },
      { status: 409 },
    );
  }
}
