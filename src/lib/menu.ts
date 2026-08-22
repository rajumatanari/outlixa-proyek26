import { and, asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  mediasoftGrupPengguna,
  mediasoftGrupPenggunaHakAkses,
  saasMenu,
} from "@/drizzle/schema";
import { GRUP_BYPASS } from "@/lib/constants/menu";

export interface Izin {
  tampil: boolean;
  simpan: boolean;
  ubah: boolean;
  hapus: boolean;
}

const IZIN_PENUH: Izin = {
  tampil: true,
  simpan: true,
  ubah: true,
  hapus: true,
};
const IZIN_KOSONG: Izin = {
  tampil: false,
  simpan: false,
  ubah: false,
  hapus: false,
};

export interface MenuNode {
  id: number;
  kode: string;
  label: string;
  ikon: string;
  url: string | null;
  anak: MenuNode[];
}

/** Muat seluruh izin (4 aksi) satu grup pada satu toko. */
export async function loadIzinGrup(
  tokoId: number,
  namaGrup: string,
): Promise<Map<string, Izin>> {
  const map = new Map<string, Izin>();
  if (namaGrup === GRUP_BYPASS) {
    // Developer: semua menu semua izin (ditandai kode "*")
    const all = await db.select({ kode: saasMenu.kode }).from(saasMenu);
    for (const m of all) map.set(m.kode, IZIN_PENUH);
    return map;
  }

  const grup = (
    await db
      .select()
      .from(mediasoftGrupPengguna)
      .where(
        and(
          eq(mediasoftGrupPengguna.idToko, tokoId),
          eq(mediasoftGrupPengguna.namaGrup, namaGrup),
        ),
      )
  )[0];
  if (!grup) return map;

  const rows = await db
    .select()
    .from(mediasoftGrupPenggunaHakAkses)
    .where(eq(mediasoftGrupPenggunaHakAkses.idGrup, grup.id));
  for (const r of rows) {
    map.set(r.menuCode, {
      tampil: r.tampil === "True",
      simpan: r.simpan === "True",
      ubah: r.ubah === "True",
      hapus: r.hapus === "True",
    });
  }
  return map;
}

/** Cek satu jenis izin; Developer otomatis boleh. */
export async function cekIzin(
  tokoId: number,
  namaGrup: string,
  menuCode: string,
  aksi: keyof Omit<Izin, never> = "tampil",
): Promise<boolean> {
  if (namaGrup === GRUP_BYPASS) return true;
  const izin = await loadIzinGrup(tokoId, namaGrup);
  return izin.get(menuCode)?.[aksi] ?? false;
}

/**
 * Bangun tree menu sidebar dari database, disaring sesuai izin `tampil` grup.
 * Induk submenu hanya tampil bila punya minimal satu anak yang tampil.
 */
export async function getMenuSidebar(
  tokoId: number,
  namaGrup: string,
): Promise<MenuNode[]> {
  const byKode = await loadIzinGrup(tokoId, namaGrup);
  const bypass = namaGrup === GRUP_BYPASS;

  const semua = await db
    .select()
    .from(saasMenu)
    .where(eq(saasMenu.aktif, true))
    .orderBy(asc(saasMenu.urutan), asc(saasMenu.id));

  const bolehTampil = (kode: string) =>
    bypass || byKode.get(kode)?.tampil === true;

  const induk = semua.filter((m) => m.parentId === null);
  const tree: MenuNode[] = [];

  for (const m of induk) {
    const anakRows = semua.filter((c) => c.parentId === m.id);
    const anakBoleh = anakRows
      .filter((c) => bolehTampil(c.kode))
      .map((c) => ({
        id: c.id,
        kode: c.kode,
        label: c.label,
        ikon: c.ikon,
        url: c.url,
        anak: [],
      }));

    if (m.url !== null && bolehTampil(m.kode)) {
      tree.push({
        id: m.id,
        kode: m.kode,
        label: m.label,
        ikon: m.ikon,
        url: m.url,
        anak: [],
      });
    } else if (anakBoleh.length > 0) {
      tree.push({
        id: m.id,
        kode: m.kode,
        label: m.label,
        ikon: m.ikon,
        url: null,
        anak: anakBoleh,
      });
    }
  }
  return tree;
}
