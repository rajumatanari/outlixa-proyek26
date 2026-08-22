import { NextRequest, NextResponse } from "next/server";
import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import {
  mediasoftGrupPengguna,
  mediasoftGrupPenggunaHakAkses,
  saasMenu,
} from "@/drizzle/schema";
import { getSession } from "@/lib/auth";
import { cekIzin } from "@/lib/menu";
import { MENU_CODES } from "@/lib/constants/menu";

/** Daftar grup + seluruh menu + izin satu grup. */
export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "TOKO" || !session.tokoId) {
    return NextResponse.json({ ok: false, pesan: "Belum login" }, { status: 401 });
  }
  const tokoId = session.tokoId;

  const grups = await db
    .select()
    .from(mediasoftGrupPengguna)
    .where(eq(mediasoftGrupPengguna.idToko, tokoId))
    .orderBy(asc(mediasoftGrupPengguna.id));

  const menus = (
    await db.select().from(saasMenu).orderBy(asc(saasMenu.urutan), asc(saasMenu.id))
  ).map((m) => ({
    id: m.id,
    kode: m.kode,
    label: m.label,
    parentId: m.parentId,
    isParent: m.url === null && m.parentId === null,
  }));

  // Kode izin khusus (aksi) yang tidak tampil di sidebar
  const kodeDiMenu = new Set(menus.map((m) => m.kode));
  const aksiKhusus = MENU_CODES.filter((k) => !kodeDiMenu.has(k) && k !== "nav_logout").map(
    (k) => ({ kode: k, label: k.replace("nav_", "").replace(/_/g, " "), parentId: null as number | null, isParent: false }),
  );

  const namaGrupParam = req.nextUrl.searchParams.get("grup") ?? grups[0]?.namaGrup;
  const grupAktif = grups.find((g) => g.namaGrup === namaGrupParam) ?? grups[0];

  let rows: Record<string, Record<string, boolean>> = {};
  if (grupAktif) {
    const izinRows = await db
      .select()
      .from(mediasoftGrupPenggunaHakAkses)
      .where(
        and(
          eq(mediasoftGrupPenggunaHakAkses.idToko, tokoId),
          eq(mediasoftGrupPenggunaHakAkses.idGrup, grupAktif.id),
        ),
      );
    for (const r of izinRows) {
      rows[r.menuCode] = {
        tampil: r.tampil === "True",
        simpan: r.simpan === "True",
        ubah: r.ubah === "True",
        hapus: r.hapus === "True",
      };
    }
  }

  return NextResponse.json({
    ok: true,
    data: {
      grups: grups.map((g) => ({ id: g.id, namaGrup: g.namaGrup })),
      grupAktif: grupAktif?.namaGrup ?? null,
      menus,
      aksiKhusus,
      rows,
      readonly:
        session.grup !== "Developer" &&
        !(await cekIzin(tokoId, session.grup, "nav_hak_akses", "ubah")),
    },
  });
}

const putSchema = z.object({
  idGrup: z.number().int().positive(),
  menuCode: z.string().trim().min(1).max(50),
  field: z.enum(["tampil", "simpan", "ubah", "hapus"]),
  value: z.boolean(),
});

/** Simpan satu ceklis izin (upsert per grup × menu). */
export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "TOKO" || !session.tokoId) {
    return NextResponse.json({ ok: false, pesan: "Belum login" }, { status: 401 });
  }
  const tokoId = session.tokoId;
  const boleh =
    session.grup === "Developer" ||
    (await cekIzin(tokoId, session.grup, "nav_hak_akses", "ubah"));
  if (!boleh) {
    return NextResponse.json(
      { ok: false, pesan: "Tidak punya izin mengubah hak akses" },
      { status: 403 },
    );
  }

  try {
    const p = putSchema.safeParse(await req.json());
    if (!p.success) {
      return NextResponse.json({ ok: false, pesan: "Data tidak valid" }, { status: 400 });
    }
    const { idGrup, menuCode, field, value } = p.data;

    // Pastikan grup milik toko ini
    const grup = (
      await db
        .select()
        .from(mediasoftGrupPengguna)
        .where(
          and(
            eq(mediasoftGrupPengguna.id, idGrup),
            eq(mediasoftGrupPengguna.idToko, tokoId),
          ),
        )
    )[0];
    if (!grup) {
      return NextResponse.json({ ok: false, pesan: "Grup tidak ditemukan" }, { status: 404 });
    }

    const existing = (
      await db
        .select()
        .from(mediasoftGrupPenggunaHakAkses)
        .where(
          and(
            eq(mediasoftGrupPenggunaHakAkses.idGrup, idGrup),
            eq(mediasoftGrupPenggunaHakAkses.menuCode, menuCode),
          ),
        )
    )[0];

    if (existing) {
      await db
        .update(mediasoftGrupPenggunaHakAkses)
        .set({ [field]: value ? "True" : "False" })
        .where(eq(mediasoftGrupPenggunaHakAkses.id, existing.id));
    } else {
      await db.insert(mediasoftGrupPenggunaHakAkses).values({
        idToko: tokoId,
        idGrup,
        menuCode,
        tampil: field === "tampil" && value ? "True" : "False",
        simpan: field === "simpan" && value ? "True" : "False",
        ubah: field === "ubah" && value ? "True" : "False",
        hapus: field === "hapus" && value ? "True" : "False",
      });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("hak-akses PUT:", err);
    return NextResponse.json({ ok: false, pesan: "Gagal menyimpan izin." }, { status: 500 });
  }
}
