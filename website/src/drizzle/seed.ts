import { config as loadEnv } from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
loadEnv({ path: path.resolve(here, "../../../backend_go/.env") });
loadEnv({ path: ".env.local", override: true });

import bcrypt from "bcryptjs";
import moment from "moment-timezone";
import { eq, inArray } from "drizzle-orm";
import { db } from "./db";
import { TZ } from "../lib/format";
import {
  outlixaGrupPengguna,
  outlixaGrupPenggunaHakAkses,
  outlixaPengguna,
  saasAdminPlatform,
  saasLangganan,
  saasMenu,
  saasPaket,
  saasRekening,
  saasToko,
} from "./schema";

/** Semua kode menu/aksi yang punya baris izin (termasuk permission-only). */
export const MENU_CODES = [
  "nav_dashboard",
  "nav_barang",
  "nav_kategori_barang",
  "nav_satuan",
  "nav_supplier",
  "nav_identitas",
  "nav_profile",
  "nav_pengguna",
  "nav_hak_akses",
  "nav_setting_harga",
  "nav_menu",
  "nav_billing",
  "nav_penjualan",
  "nav_pembelian",
  "nav_hapus_penjualan",
  "nav_hapus_pembelian",
  "nav_laporan_pembelian",
  "nav_laporan_penjualan",
  "nav_import_db",
  "nav_reset_data",
  "nav_export_db",
  "nav_logout",
];

interface MenuDef {
  kode: string;
  label: string;
  ikon: string;
  url?: string;
  anak?: Array<{ kode: string; label: string; ikon: string; url: string }>;
}

/** Struktur menu & submenu sidebar — datanya dari tabel saas_menu. */
export const MENU_TREE: MenuDef[] = [
  { kode: "nav_dashboard", label: "Dashboard", ikon: "fa-solid fa-house", url: "/pos/dashboard" },
  { kode: "nav_barang", label: "Barang", ikon: "fa-solid fa-boxes-stacked", url: "/pos/barang" },
  { kode: "nav_kategori_barang", label: "Kategori Barang", ikon: "fa-solid fa-tags", url: "/pos/kategori" },
  { kode: "nav_satuan", label: "Satuan", ikon: "fa-solid fa-layer-group", url: "/pos/satuan" },
  { kode: "nav_supplier", label: "Supplier", ikon: "fa-solid fa-truck", url: "/pos/supplier" },
  { kode: "nav_setting_harga", label: "Setting Harga", ikon: "fa-solid fa-coins", url: "/pos/setting-harga" },
  { kode: "nav_penjualan", label: "Penjualan", ikon: "fa-solid fa-cart-shopping", url: "/pos/penjualan" },
  { kode: "nav_pembelian", label: "Pembelian", ikon: "fa-solid fa-bag-shopping", url: "/pos/pembelian" },
  {
    kode: "laporan",
    label: "Laporan",
    ikon: "fa-solid fa-chart-line",
    anak: [
      { kode: "nav_laporan_penjualan", label: "Laporan Penjualan", ikon: "fa-solid fa-file-pdf", url: "/pos/laporan/penjualan" },
      { kode: "nav_laporan_pembelian", label: "Laporan Pembelian", ikon: "fa-solid fa-file-invoice-dollar", url: "/pos/laporan/pembelian" },
    ],
  },
  {
    kode: "pengaturan",
    label: "Manajemen Toko",
    ikon: "fa-solid fa-store",
    anak: [
      { kode: "nav_identitas", label: "Identitas Toko", ikon: "fa-solid fa-id-card", url: "/pos/identitas" },
      { kode: "nav_menu", label: "Manajemen Menu", ikon: "fa-solid fa-list-check", url: "/pos/menu" },
      { kode: "nav_pengguna", label: "Pengguna", ikon: "fa-solid fa-users", url: "/pos/pengguna" },
      { kode: "nav_hak_akses", label: "Hak Akses", ikon: "fa-solid fa-user-shield", url: "/pos/hak-akses" },
      { kode: "nav_billing", label: "Billing & Langganan", ikon: "fa-solid fa-wallet", url: "/pos/billing" },
    ],
  },
  { kode: "nav_profile", label: "Profile", ikon: "fa-solid fa-user-gear", url: "/pos/profile" },
];

async function getMenuByKode(kode: string) {
  return (await db.select().from(saasMenu).where(eq(saasMenu.kode, kode)))[0];
}

/** Pastikan struktur saas_menu lengkap (idempotent). */
export async function ensureMenuDatabase(): Promise<void> {
  let urutan = 1;
  for (const item of MENU_TREE) {
    if (item.anak) {
      let induk = await getMenuByKode(item.kode);
      if (!induk) {
        await db.insert(saasMenu).values({
          kode: item.kode,
          label: item.label,
          ikon: item.ikon,
          url: null,
          urutan,
        });
        induk = await getMenuByKode(item.kode);
        if (!induk) throw new Error(`Gagal membuat menu induk ${item.kode}`);
        urutan++;
      }
      let u = 1;
      for (const a of item.anak) {
        if (!(await getMenuByKode(a.kode))) {
          await db.insert(saasMenu).values({
            kode: a.kode,
            label: a.label,
            ikon: a.ikon,
            url: a.url,
            parentId: induk.id,
            urutan: u++,
          });
        }
      }
    } else {
      if (!(await getMenuByKode(item.kode))) {
        await db.insert(saasMenu).values({
          kode: item.kode,
          label: item.label,
          ikon: item.ikon,
          url: item.url ?? null,
          urutan,
        });
        urutan++;
      }
    }
  }
}

/** Nilai izin bawaan saat baris izin dibuat untuk grup tertentu. */
function izinDefault(namaGrup: string, kode: string) {
  const dev = namaGrup === "Developer";
  if (dev) return { tampil: "True", simpan: "True", ubah: "True", hapus: "True" };
  if (kode.startsWith("nav_hapus")) {
    return { tampil: "False", simpan: "False", ubah: "False", hapus: "False" };
  }
  const terbatas =
    kode === "nav_menu" ||
    kode === "nav_hak_akses" ||
    kode === "nav_reset_data" ||
    kode === "nav_import_db" ||
    kode === "nav_export_db";
  return {
    tampil: "True",
    simpan: terbatas ? "False" : "True",
    ubah: "False",
    hapus: "False",
  };
}

/** Pastikan SETIAP grup di toko punya baris izin untuk SEMUA kode menu. */
export async function ensureIzinToko(tokoId: number): Promise<number> {
  const grups = await db
    .select()
    .from(outlixaGrupPengguna)
    .where(eq(outlixaGrupPengguna.idToko, tokoId));
  const rows = await db
    .select()
    .from(outlixaGrupPenggunaHakAkses)
    .where(eq(outlixaGrupPenggunaHakAkses.idToko, tokoId));
  const sudah = new Set(rows.map((r) => `${r.idGrup}:${r.menuCode}`));

  let dibuat = 0;
  for (const g of grups) {
    for (const kode of MENU_CODES) {
      if (sudah.has(`${g.id}:${kode}`)) continue;
      const iz = izinDefault(g.namaGrup, kode);
      await db.insert(outlixaGrupPenggunaHakAkses).values({
        idToko: tokoId,
        idGrup: g.id,
        menuCode: kode,
        ...iz,
      });
      dibuat++;
    }
  }
  return dibuat;
}

async function seed() {
  console.log("=== SEED Outlixa ===");

  await ensureMenuDatabase();
  console.log("+ Struktur menu (saas_menu) dipastikan lengkap");

  // 1. Paket langganan
  const paketData = [
    {
      kodePaket: "BASIC",
      namaPaket: "Basic",
      hargaBulanan: "49000.00",
      maxUser: 3,
      maxBarang: 500,
      fitur: [
        "3 pengguna",
        "500 barang",
        "Kasir penjualan & pembelian",
        "Laporan dasar",
        "1 outlet",
      ],
      urutan: 1,
    },
    {
      kodePaket: "PRO",
      namaPaket: "Pro",
      hargaBulanan: "99000.00",
      maxUser: 10,
      maxBarang: 5000,
      fitur: [
        "10 pengguna",
        "5.000 barang",
        "Semua fitur Basic",
        "Setting harga draft-terapkan",
        "Grafik laporan + export PDF",
        "Prioritas support",
      ],
      urutan: 2,
    },
    {
      kodePaket: "BUSINESS",
      namaPaket: "Business",
      hargaBulanan: "199000.00",
      maxUser: 25,
      maxBarang: 25000,
      fitur: [
        "25 pengguna",
        "25.000 barang",
        "Semua fitur Pro",
        "Multi grup & hak akses lanjutan",
        "Support prioritas tertinggi",
      ],
      urutan: 3,
    },
  ];

  for (const p of paketData) {
    const existing = await db
      .select()
      .from(saasPaket)
      .where(eq(saasPaket.kodePaket, p.kodePaket));
    if (existing.length === 0) {
      await db.insert(saasPaket).values(p);
      console.log(`+ Paket ${p.kodePaket}`);
    }
  }

  // 2. Rekening pembayaran contoh (nonaktif sampai diisi admin platform)
  const rek = await db.select().from(saasRekening);
  if (rek.length === 0) {
    await db.insert(saasRekening).values({
      namaBank: "BCA",
      noRekening: "0000000000",
      atasNama: "Outlixa",
      isActive: false,
    });
    console.log("+ Rekening contoh (nonaktif)");
  }

  // 2b. Akun superadmin level platform
  const emailSuper = "superadmin@outlixa.test";
  const adminAda = await db
    .select()
    .from(saasAdminPlatform)
    .where(inArray(saasAdminPlatform.email, [emailSuper, "superadmin@outlixa.test"]));
  if (adminAda.length === 0) {
    await db.insert(saasAdminPlatform).values({
      nama: "Super Admin Platform",
      email: emailSuper,
      kataSandi: await bcrypt.hash("superadmin123", 10),
      statusAktif: true,
      dibuatPada: moment.tz(TZ).toDate(),
    });
    console.log("+ Superadmin platform (login: superadmin@outlixa.test / superadmin123)");
  }

  // 3. Toko demo + owner + grup default + hak akses (khusus non-production)
  const emailDemo = "owner@toko-demo.test";
  const demoAda = await db
    .select()
    .from(outlixaPengguna)
    .where(eq(outlixaPengguna.email, emailDemo));

  if (demoAda.length === 0 && process.env.NODE_ENV !== "production") {
    const now = moment.tz(TZ).toDate();
    const JUMLAH_TRIAL = 14; // hari — paritas TRIAL_DAYS backend_go/.env
    const trialEnd = moment.tz(TZ).add(JUMLAH_TRIAL, "days").toDate();

    await db.insert(saasToko).values({
      slug: "toko-demo",
      namaToko: "Toko Demo Outlixa",
      emailOwner: "demo@outlixa.test",
      telepon: "081234567890",
      alamat: "Jl. Contoh No. 1, Jakarta",
      status: "TRIAL",
      trialSampai: trialEnd,
      dibuatPada: now,
    });
    const tokoDemo = (
      await db.select().from(saasToko).where(eq(saasToko.slug, "toko-demo"))
    )[0];
    if (!tokoDemo) throw new Error("Gagal membuat toko demo");
    const tokoId = tokoDemo.id;

    await db.insert(outlixaPengguna).values({
      idToko: tokoId,
      namaPengguna: "owner",
      email: emailDemo,
      kataSandi: await bcrypt.hash("password123", 10),
      namaLengkap: "Pemilik Toko Demo",
      grup: "Developer",
      tglWktSimpan: now,
      statusUser: "Aktif",
    });

    // Identitas toko demo (dipakai kop struk & laporan)
    const { outlixaIdentitas } = await import("./schema");
    const idtAda = await db
      .select()
      .from(outlixaIdentitas)
      .where(eq(outlixaIdentitas.idToko, tokoId));
    if (idtAda.length === 0) {
      await db.insert(outlixaIdentitas).values({
        idToko: tokoId,
        namatoko: "Toko Demo Outlixa",
        alamattoko: "Jl. Contoh No. 1, Jakarta",
        nomortelptoko: "021-555123",
        alamatemailowner: "demo@outlixa.test",
      });
    }

    // Grup default per toko (pola sistem lama)
    const NAMA_GRUP_DEFAULT = ["Developer", "admin", "OP", "KASIR"];
    await db.insert(outlixaGrupPengguna).values(
      NAMA_GRUP_DEFAULT.map((g) => ({ idToko: tokoId, namaGrup: g })),
    );

    // Langganan trial paket PRO
    const pro = (
      await db.select().from(saasPaket).where(eq(saasPaket.kodePaket, "PRO"))
    )[0];
    if (pro) {
      await db.insert(saasLangganan).values({
        idToko: tokoId,
        idPaket: pro.id,
        tglMulai: now.toISOString().slice(0, 10),
        tglBerakhir: trialEnd.toISOString().slice(0, 10),
        status: "TRIAL",
      });
    }

    console.log("+ Toko demo 'toko-demo' (login: owner@toko-demo.test / password123)");
  }

  // 4. Lengkapi izin menu untuk SEMUA toko yang sudah ada (backfill)
  const semuaToko = await db.select().from(saasToko);
  for (const t of semuaToko) {
    const n = await ensureIzinToko(t.id);
    if (n > 0) console.log(`+ ${n} baris izin ditambahkan untuk '${t.slug}'`);
  }

  console.log("=== SEED SELESAI ===");
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
