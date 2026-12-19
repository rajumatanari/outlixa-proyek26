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
  stronexGrupPengguna,
  stronexGrupPenggunaHakAkses,
  stronexPengguna,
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
  "nav_penyetokkan",
  "nav_hapus_penjualan",
  "nav_hapus_pembelian",
  "nav_laporan_pembelian",
  "nav_laporan_penjualan",
  "nav_laporan_laba_rugi",
  "nav_pengeluaran",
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

/** Struktur menu & submenu sidebar — datanya dari tabel saas_menu.
 *  Pengelompokan mengikuti kegunaan:
 *  - Dashboard: ringkasan
 *  - Transaksi: Penjualan, Pembelian
 *  - Produk & Stok: master barang, kategori, satuan, supplier, setting harga
 *  - Laporan & Keuangan: laporan penjualan/pembelian/laba rugi + biaya operasional
 *  - Pengaturan: identitas toko, pengguna, hak akses, menu, billing
 *  - Profile: akun pengguna yang sedang login
 */
export const MENU_TREE: MenuDef[] = [
  { kode: "nav_dashboard", label: "Dashboard", ikon: "fa-solid fa-house", url: "/pos/dashboard" },
  {
    kode: "transaksi",
    label: "Transaksi",
    ikon: "fa-solid fa-arrow-right-arrow-left",
    anak: [
      { kode: "nav_penjualan", label: "Penjualan", ikon: "fa-solid fa-cart-shopping", url: "/pos/penjualan" },
      { kode: "nav_pembelian", label: "Pembelian", ikon: "fa-solid fa-bag-shopping", url: "/pos/pembelian" },
      { kode: "nav_penyetokkan", label: "Penyetokkan", ikon: "fa-solid fa-boxes-packing", url: "/pos/penyetokkan" },
    ],
  },
  {
    kode: "produk",
    label: "Produk & Stok",
    ikon: "fa-solid fa-box-open",
    anak: [
      { kode: "nav_barang", label: "Barang", ikon: "fa-solid fa-boxes-stacked", url: "/pos/barang" },
      { kode: "nav_kategori_barang", label: "Kategori Barang", ikon: "fa-solid fa-tags", url: "/pos/kategori" },
      { kode: "nav_satuan", label: "Satuan", ikon: "fa-solid fa-layer-group", url: "/pos/satuan" },
      { kode: "nav_supplier", label: "Supplier", ikon: "fa-solid fa-truck", url: "/pos/supplier" },
      { kode: "nav_setting_harga", label: "Setting Harga", ikon: "fa-solid fa-coins", url: "/pos/setting-harga" },
    ],
  },
  {
    kode: "laporan",
    label: "Laporan & Keuangan",
    ikon: "fa-solid fa-chart-line",
    anak: [
      { kode: "nav_laporan_penjualan", label: "Laporan Penjualan", ikon: "fa-solid fa-file-pdf", url: "/pos/laporan/penjualan" },
      { kode: "nav_laporan_pembelian", label: "Laporan Pembelian", ikon: "fa-solid fa-file-invoice-dollar", url: "/pos/laporan/pembelian" },
      { kode: "nav_laporan_laba_rugi", label: "Laporan Laba Rugi", ikon: "fa-solid fa-chart-pie", url: "/pos/laporan/laba-rugi" },
      { kode: "nav_pengeluaran", label: "Biaya Operasional", ikon: "fa-solid fa-money-bill-wave", url: "/pos/pengeluaran" },
    ],
  },
  {
    kode: "pengaturan",
    label: "Pengaturan",
    ikon: "fa-solid fa-gear",
    anak: [
      { kode: "nav_identitas", label: "Identitas Toko", ikon: "fa-solid fa-id-card", url: "/pos/identitas" },
      { kode: "nav_pengguna", label: "Pengguna", ikon: "fa-solid fa-users", url: "/pos/pengguna" },
      { kode: "nav_hak_akses", label: "Hak Akses", ikon: "fa-solid fa-user-shield", url: "/pos/hak-akses" },
      { kode: "nav_menu", label: "Manajemen Menu", ikon: "fa-solid fa-list-check", url: "/pos/menu" },
      { kode: "nav_billing", label: "Billing & Langganan", ikon: "fa-solid fa-wallet", url: "/pos/billing" },
    ],
  },
  { kode: "nav_profile", label: "Profile", ikon: "fa-solid fa-user-gear", url: "/pos/profile" },
];

async function getMenuByKode(kode: string) {
  return (await db.select().from(saasMenu).where(eq(saasMenu.kode, kode)))[0];
}

/** Pastikan struktur saas_menu sesuai MENU_TREE (idempotent).
 *  Baris yang sudah ada diselaraskan parent & urutannya agar regrouping menu
 *  terlihat di database lama; label/ikon/url item tidak ditimpa agar kustomisasi
 *  lewat Manajemen Menu tetap terjaga. Label/ikon grup induk diselaraskan karena
 *  grup adalah struktur bawaan, bukan kode izin. */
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
      } else {
        await db
          .update(saasMenu)
          .set({
            label: item.label,
            ikon: item.ikon,
            url: null,
            parentId: null,
            urutan,
            aktif: true,
          })
          .where(eq(saasMenu.id, induk.id));
      }
      urutan++;

      let u = 1;
      for (const a of item.anak) {
        const ada = await getMenuByKode(a.kode);
        if (!ada) {
          await db.insert(saasMenu).values({
            kode: a.kode,
            label: a.label,
            ikon: a.ikon,
            url: a.url,
            parentId: induk.id,
            urutan: u,
          });
        } else {
          await db
            .update(saasMenu)
            .set({ parentId: induk.id, urutan: u, aktif: true })
            .where(eq(saasMenu.id, ada.id));
        }
        u++;
      }
    } else {
      const ada = await getMenuByKode(item.kode);
      if (!ada) {
        await db.insert(saasMenu).values({
          kode: item.kode,
          label: item.label,
          ikon: item.ikon,
          url: item.url ?? null,
          urutan,
        });
      } else {
        await db
          .update(saasMenu)
          .set({ parentId: null, urutan, aktif: true })
          .where(eq(saasMenu.id, ada.id));
      }
      urutan++;
    }
  }
}

/** Nilai izin bawaan saat baris izin dibuat untuk grup tertentu. */
function izinDefault(namaGrup: string, kode: string) {
  const dev = namaGrup === "Developer";
  if (dev && kode !== "nav_pengguna") return { tampil: "True", simpan: "True", ubah: "True", hapus: "True" };
  if (dev) return { tampil: "False", simpan: "False", ubah: "False", hapus: "False" };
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
    .from(stronexGrupPengguna)
    .where(eq(stronexGrupPengguna.idToko, tokoId));
  const rows = await db
    .select()
    .from(stronexGrupPenggunaHakAkses)
    .where(eq(stronexGrupPenggunaHakAkses.idToko, tokoId));
  const sudah = new Set(rows.map((r) => `${r.idGrup}:${r.menuCode}`));

  let dibuat = 0;
  for (const g of grups) {
    for (const kode of MENU_CODES) {
      if (sudah.has(`${g.id}:${kode}`)) continue;
      const iz = izinDefault(g.namaGrup, kode);
      await db.insert(stronexGrupPenggunaHakAkses).values({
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
  console.log("=== SEED Stronex ===");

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
      atasNama: "Stronex",
      isActive: false,
    });
    console.log("+ Rekening contoh (nonaktif)");
  }

  // 2b. Akun superadmin level platform
  const emailSuper = process.env.SEED_SUPERADMIN_EMAIL?.trim() || "superadmin@stronex.test";
  const adminAda = await db
    .select()
    .from(saasAdminPlatform)
    .where(inArray(saasAdminPlatform.email, [emailSuper, "superadmin@stronex.test"]));
  if (adminAda.length === 0) {
    const superPassword = process.env.SEED_SUPERADMIN_PASSWORD ?? "";
    if (superPassword.length < 12) {
      throw new Error("SEED_SUPERADMIN_PASSWORD wajib diisi minimal 12 karakter untuk membuat superadmin.");
    }
    await db.insert(saasAdminPlatform).values({
      nama: "Super Admin Platform",
      email: emailSuper,
      kataSandi: await bcrypt.hash(superPassword, 10),
      statusAktif: true,
      dibuatPada: moment.tz(TZ).toDate(),
    });
    console.log(`+ Superadmin platform dibuat (${emailSuper})`);
  }

  // 3. Toko demo + owner + grup default + hak akses (khusus non-production)
  const emailDemo = process.env.SEED_DEMO_EMAIL?.trim() || "owner@toko-demo.test";
  const demoAda = await db
    .select()
    .from(stronexPengguna)
    .where(eq(stronexPengguna.email, emailDemo));
  const demoPassword = process.env.SEED_DEMO_PASSWORD ?? "";

  if (demoAda.length === 0 && process.env.NODE_ENV !== "production" && demoPassword.length < 12) {
    console.warn("+ Toko demo dilewati: set SEED_DEMO_PASSWORD minimal 12 karakter untuk membuatnya.");
  } else if (demoAda.length === 0 && process.env.NODE_ENV !== "production") {
    const now = moment.tz(TZ).toDate();
    const JUMLAH_TRIAL = 14; // hari — paritas TRIAL_DAYS backend_go/.env
    const trialEnd = moment.tz(TZ).add(JUMLAH_TRIAL, "days").toDate();

    await db.insert(saasToko).values({
      slug: "toko-demo",
      namaToko: "Toko Demo Stronex",
      emailOwner: "demo@stronex.test",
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

    await db.insert(stronexPengguna).values({
      idToko: tokoId,
      namaPengguna: "owner",
      email: emailDemo,
      kataSandi: await bcrypt.hash(demoPassword, 10),
      namaLengkap: "Pemilik Toko Demo",
      grup: "Developer",
      tglWktSimpan: now,
      statusUser: "Aktif",
    });

    // Identitas toko demo (dipakai kop struk & laporan)
    const { stronexIdentitas } = await import("./schema");
    const idtAda = await db
      .select()
      .from(stronexIdentitas)
      .where(eq(stronexIdentitas.idToko, tokoId));
    if (idtAda.length === 0) {
      await db.insert(stronexIdentitas).values({
        idToko: tokoId,
        namatoko: "Toko Demo Stronex",
        alamattoko: "Jl. Contoh No. 1, Jakarta",
        nomortelptoko: "021-555123",
        alamatemailowner: "demo@stronex.test",
      });
    }

    // Grup default per toko (pola sistem lama)
    const NAMA_GRUP_DEFAULT = ["Developer", "admin", "OP", "KASIR"];
    await db.insert(stronexGrupPengguna).values(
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

    console.log(`+ Toko demo 'toko-demo' dibuat (login: ${emailDemo})`);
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
