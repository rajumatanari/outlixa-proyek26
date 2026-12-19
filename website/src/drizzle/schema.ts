import {
  bigint,
  boolean,
  char,
  date,
  datetime,
  decimal,
  foreignKey,
  index,
  int,
  json,
  mysqlEnum,
  mysqlTable,
  text,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";

/* ============================== LAYER SAAS ============================== */

export const saasPaket = mysqlTable("saas_paket", {
  id: int("id").autoincrement().primaryKey(),
  kodePaket: varchar("kode_paket", { length: 30 }).notNull().unique(),
  namaPaket: varchar("nama_paket", { length: 100 }).notNull(),
  hargaBulanan: decimal("harga_bulanan", { precision: 12, scale: 2 }).notNull(),
  maxUser: int("max_user").notNull().default(3),
  maxBarang: int("max_barang").notNull().default(500),
  fitur: json("fitur").$type<string[]>().notNull().default([]),
  isActive: boolean("is_active").notNull().default(true),
  urutan: int("urutan").notNull().default(0),
});

export const saasToko = mysqlTable(
  "saas_toko",
  {
    id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
    slug: varchar("slug", { length: 80 }).notNull(),
    namaToko: varchar("nama_toko", { length: 150 }).notNull(),
    emailOwner: varchar("email_owner", { length: 120 }).notNull(),
    telepon: varchar("telepon", { length: 20 }),
    alamat: text("alamat"),
    status: mysqlEnum("status", ["TRIAL", "AKTIF", "SUSPENDED"])
      .notNull()
      .default("TRIAL"),
    trialSampai: datetime("trial_sampai"),
    dibuatPada: datetime("dibuat_pada").notNull(),
  },
  (t) => [
    uniqueIndex("uq_saas_toko_slug").on(t.slug),
    uniqueIndex("uq_saas_toko_email_owner").on(t.emailOwner),
  ],
);

export const saasLangganan = mysqlTable(
  "saas_langganan",
  {
    id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
    idToko: bigint("id_toko", { mode: "number" }).notNull(),
    idPaket: int("id_paket").notNull(),
    tglMulai: date("tgl_mulai", { mode: "string" }).notNull(),
    tglBerakhir: date("tgl_berakhir", { mode: "string" }).notNull(),
    status: mysqlEnum("status", [
      "TRIAL",
      "AKTIF",
      "JATUH_TEMPO",
      "EXPIRED",
      "DIBATALKAN",
    ]).notNull(),
  },
  (t) => [
    uniqueIndex("uq_langganan_toko_mulai").on(t.idToko, t.tglMulai),
    index("idx_langganan_toko").on(t.idToko),
    foreignKey({
      name: "fk_langganan_toko",
      columns: [t.idToko],
      foreignColumns: [saasToko.id],
    }),
    foreignKey({
      name: "fk_langganan_paket",
      columns: [t.idPaket],
      foreignColumns: [saasPaket.id],
    }),
  ],
);

export const saasInvoice = mysqlTable(
  "saas_invoice",
  {
    id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
    nomorInvoice: varchar("nomor_invoice", { length: 40 }).notNull(),
    idToko: bigint("id_toko", { mode: "number" }).notNull(),
    idLangganan: bigint("id_langganan", { mode: "number" }),
    periode: char("periode", { length: 7 }).notNull(),
    jumlah: decimal("jumlah", { precision: 12, scale: 2 }).notNull(),
    total: decimal("total", { precision: 12, scale: 2 }).notNull(),
    status: mysqlEnum("status", [
      "UNPAID",
      "MENUNGGU_VERIFIKASI",
      "PAID",
      "OVERDUE",
      "DIBATALKAN",
    ])
      .notNull()
      .default("UNPAID"),
    jatuhTempo: date("jatuh_tempo", { mode: "string" }).notNull(),
    metodePembayaran: varchar("metode_pembayaran", { length: 50 }),
    buktiBayaran: varchar("bukti_bayaran", { length: 255 }),
    diverifikasiOleh: bigint("diverifikasi_oleh", { mode: "number" }),
    verifiedAt: datetime("verified_at"),
    catatan: text("catatan"),
    dibuatPada: datetime("dibuat_pada").notNull(),
  },
  (t) => [
    uniqueIndex("uq_invoice_nomor").on(t.nomorInvoice),
    index("idx_invoice_toko").on(t.idToko),
    index("idx_invoice_status_periode").on(t.status, t.periode),
    foreignKey({
      name: "fk_invoice_toko",
      columns: [t.idToko],
      foreignColumns: [saasToko.id],
    }),
    foreignKey({
      name: "fk_invoice_langganan",
      columns: [t.idLangganan],
      foreignColumns: [saasLangganan.id],
    }),
  ],
);

export const saasRekening = mysqlTable("saas_rekening", {
  id: int("id").autoincrement().primaryKey(),
  namaBank: varchar("nama_bank", { length: 50 }).notNull(),
  noRekening: varchar("no_rekening", { length: 40 }).notNull(),
  atasNama: varchar("atas_nama", { length: 100 }).notNull(),
  isActive: boolean("is_active").notNull().default(true),
});

/** Akun superadmin level PLATFORM (bukan bagian dari toko mana pun). */
export const saasAdminPlatform = mysqlTable(
  "saas_admin_platform",
  {
    id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
    nama: varchar("nama", { length: 100 }).notNull(),
    email: varchar("email", { length: 120 }).notNull(),
    kataSandi: varchar("kata_sandi", { length: 255 }).notNull(),
    statusAktif: boolean("status_aktif").notNull().default(true),
    dibuatPada: datetime("dibuat_pada").notNull(),
    terakhirLogin: datetime("terakhir_login"),
    ipLogin: varchar("ip_login", { length: 45 }),
    negaraLogin: varchar("negara_login", { length: 100 }),
    ispLogin: varchar("isp_login", { length: 150 }),
    deviceLogin: varchar("device_login", { length: 120 }),
  },
  (t) => [uniqueIndex("uq_admin_platform_email").on(t.email)],
);

export const saasLogAktivitas = mysqlTable(
  "saas_log_aktivitas",
  {
    id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
    idToko: bigint("id_toko", { mode: "number" }),
    actor: varchar("actor", { length: 120 }).notNull(),
    aksi: varchar("aksi", { length: 255 }).notNull(),
    detail: json("detail").$type<Record<string, unknown>>(),
    createdAt: datetime("created_at").notNull(),
  },
  (t) => [index("idx_log_created").on(t.createdAt)],
);

/** Struktur menu & submenu sidebar — datanya dari database. */
export const saasMenu = mysqlTable(
  "saas_menu",
  {
    id: int("id").autoincrement().primaryKey(),
    kode: varchar("kode", { length: 50 }).notNull(),
    label: varchar("label", { length: 100 }).notNull(),
    ikon: varchar("ikon", { length: 60 }).notNull().default("fa-solid fa-circle"),
    url: varchar("url", { length: 120 }),
    parentId: int("parent_id"),
    urutan: int("urutan").notNull().default(0),
    aktif: boolean("aktif").notNull().default(true),
  },
  (t) => [
    uniqueIndex("uq_menu_kode").on(t.kode),
    foreignKey({
      name: "fk_menu_parent",
      columns: [t.parentId],
      foreignColumns: [t.id],
    }),
  ],
);

/* ==================== LAYER POS (migrasi SQLite + id_toko) ==================== */

/* ---------- Master Data ---------- */

export const stronexPengguna = mysqlTable(
  "stronex_pengguna",
  {
    id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
    idToko: bigint("id_toko", { mode: "number" }).notNull(),
    namaPengguna: varchar("nama_pengguna", { length: 50 }).notNull(),
    email: varchar("email", { length: 120 }).notNull(),
    kataSandi: varchar("kata_sandi", { length: 255 }).notNull(),
    namaLengkap: varchar("nama_lengkap", { length: 50 }),
    grup: varchar("grup", { length: 50 }).notNull().default("KASIR"),
    tglWktSimpan: datetime("tgl_wkt_simpan"),
    tglWktEdit: datetime("tgl_wkt_edit"),
    statusUser: varchar("status_user", { length: 11 })
      .notNull()
      .default("Aktif"),
    terakhirLogin: datetime("terakhir_login"),
    ipLogin: varchar("ip_login", { length: 45 }),
    negaraLogin: varchar("negara_login", { length: 100 }),
    ispLogin: varchar("isp_login", { length: 150 }),
    deviceLogin: varchar("device_login", { length: 120 }),
  },
  (t) => [
    uniqueIndex("uq_pengguna_email").on(t.email),
    uniqueIndex("uq_pengguna_toko_nama").on(t.idToko, t.namaPengguna),
    foreignKey({
      name: "fk_pengguna_toko",
      columns: [t.idToko],
      foreignColumns: [saasToko.id],
    }),
  ],
);

export const stronexGrupPengguna = mysqlTable(
  "stronex_grup_pengguna",
  {
    id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
    idToko: bigint("id_toko", { mode: "number" }).notNull(),
    namaGrup: varchar("nama_grup", { length: 50 }).notNull(),
  },
  (t) => [
    uniqueIndex("uq_grup_toko_nama").on(t.idToko, t.namaGrup),
    foreignKey({
      name: "fk_grup_toko",
      columns: [t.idToko],
      foreignColumns: [saasToko.id],
    }),
  ],
);

export const stronexGrupPenggunaHakAkses = mysqlTable(
  "stronex_grup_pengguna_hak_akses",
  {
    id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
    idToko: bigint("id_toko", { mode: "number" }).notNull(),
    idGrup: bigint("id_grup", { mode: "number" }).notNull(),
    menuCode: varchar("menu_code", { length: 50 }).notNull(),
    tampil: varchar("tampil", { length: 5 }).notNull().default("False"),
    simpan: varchar("simpan", { length: 5 }).notNull().default("False"),
    ubah: varchar("ubah", { length: 5 }).notNull().default("False"),
    hapus: varchar("hapus", { length: 5 }).notNull().default("False"),
  },
  (t) => [
    uniqueIndex("uq_grup_hak_akses").on(t.idGrup, t.menuCode),
    index("idx_hak_akses_toko").on(t.idToko),
    foreignKey({
      name: "fk_gpha_toko",
      columns: [t.idToko],
      foreignColumns: [saasToko.id],
    }),
    foreignKey({
      name: "fk_gpha_grup",
      columns: [t.idGrup],
      foreignColumns: [stronexGrupPengguna.id],
    }),
  ],
);

export const stronexPenggunaHakAkses = mysqlTable(
  "stronex_pengguna_hak_akses",
  {
    id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
    idToko: bigint("id_toko", { mode: "number" }).notNull(),
    idPengguna: bigint("id_pengguna", { mode: "number" }).notNull(),
    kdHak: varchar("kd_hak", { length: 50 }).notNull(),
    status: varchar("status", { length: 5 }).notNull().default("False"),
  },
  (t) => [
    uniqueIndex("uq_pengguna_hak").on(t.idPengguna, t.kdHak),
    foreignKey({
      name: "fk_pha_toko",
      columns: [t.idToko],
      foreignColumns: [saasToko.id],
    }),
    foreignKey({
      name: "fk_pha_pengguna",
      columns: [t.idPengguna],
      foreignColumns: [stronexPengguna.id],
    }),
  ],
);

export const stronexIdentitas = mysqlTable(
  "stronex_identitas",
  {
    id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
    idToko: bigint("id_toko", { mode: "number" }).notNull(),
    namatoko: varchar("namatoko", { length: 255 }).notNull(),
    alamattoko: text("alamattoko"),
    nomortelptoko: varchar("nomortelptoko", { length: 30 }),
    nomorwaowner: varchar("nomorwaowner", { length: 14 }),
    alamatemailowner: varchar("alamatemailowner", { length: 100 }),
  },
  (t) => [
    uniqueIndex("uq_identitas_toko").on(t.idToko),
    foreignKey({
      name: "fk_identitas_toko",
      columns: [t.idToko],
      foreignColumns: [saasToko.id],
    }),
  ],
);

/* ---------- Barang & Inventory ---------- */

export const stronexSatuan = mysqlTable(
  "stronex_satuan",
  {
    kdSatuan: int("kd_satuan").autoincrement().primaryKey(),
    idToko: bigint("id_toko", { mode: "number" }).notNull(),
    namaSatuan: varchar("nama_satuan", { length: 30 }).notNull(),
  },
  (t) => [
    index("idx_satuan_toko").on(t.idToko),
    foreignKey({
      name: "fk_satuan_toko",
      columns: [t.idToko],
      foreignColumns: [saasToko.id],
    }),
  ],
);

export const stronexKategoriBarang = mysqlTable(
  "stronex_kategori_barang",
  {
    kdKategoriBarang: int("kd_kategori_barang").autoincrement().primaryKey(),
    idToko: bigint("id_toko", { mode: "number" }).notNull(),
    kategoriBarang: varchar("kategori_barang", { length: 50 }).notNull(),
  },
  (t) => [
    index("idx_kategori_toko").on(t.idToko),
    foreignKey({
      name: "fk_kategori_toko",
      columns: [t.idToko],
      foreignColumns: [saasToko.id],
    }),
  ],
);

export const stronexBarang = mysqlTable(
  "stronex_barang",
  {
    id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
    idToko: bigint("id_toko", { mode: "number" }).notNull(),
    kdBarang: varchar("kd_barang", { length: 25 }).notNull(),
    namaBarang: varchar("nama_barang", { length: 150 }).notNull(),
    tglWktSimpan: datetime("tgl_wkt_simpan"),
    tglWktUbah: datetime("tgl_wkt_ubah"),
    fotoBarang: varchar("foto_barang", { length: 255 }),
    deskripsiBarang: varchar("deskripsi_barang", { length: 255 }),
    namaPengguna: varchar("nama_pengguna", { length: 50 }),
    stok: int("stok").notNull().default(0),
    kdSatuan: int("kd_satuan"),
    jenisTransaksi: varchar("jenis_transaksi", { length: 7 })
      .notNull()
      .default("INCOME"),
    kdKategoriBarang: int("kd_kategori_barang"),
  },
  (t) => [
    uniqueIndex("uq_barang_toko_kd").on(t.idToko, t.kdBarang),
    index("idx_barang_toko_nama").on(t.idToko, t.namaBarang),
    foreignKey({
      name: "fk_barang_toko",
      columns: [t.idToko],
      foreignColumns: [saasToko.id],
    }),
  ],
);

export const stronexHarga = mysqlTable(
  "stronex_harga",
  {
    id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
    idToko: bigint("id_toko", { mode: "number" }).notNull(),
    idBarang: bigint("id_barang", { mode: "number" }).notNull(),
    hargaBarang: decimal("harga_barang", { precision: 14, scale: 2 })
      .notNull()
      .default("0"),
    potongan: int("potongan").notNull().default(0),
    hargaModal: decimal("harga_modal", { precision: 14, scale: 2 })
      .notNull()
      .default("0"),
  },
  (t) => [
    uniqueIndex("uq_harga_toko_barang").on(t.idToko, t.idBarang),
    foreignKey({
      name: "fk_harga_toko",
      columns: [t.idToko],
      foreignColumns: [saasToko.id],
    }),
    foreignKey({
      name: "fk_harga_barang",
      columns: [t.idBarang],
      foreignColumns: [stronexBarang.id],
    }),
  ],
);

export const stronexHargaTemp = mysqlTable(
  "stronex_harga_temp",
  {
    kdHargaTemp: bigint("kd_harga_temp", { mode: "number" })
      .autoincrement()
      .primaryKey(),
    idToko: bigint("id_toko", { mode: "number" }).notNull(),
    idBarang: bigint("id_barang", { mode: "number" }).notNull(),
    hargaBarang: decimal("harga_barang", { precision: 14, scale: 2 })
      .notNull()
      .default("0"),
    hargaModal: decimal("harga_modal", { precision: 14, scale: 2 })
      .notNull()
      .default("0"),
    potongan: int("potongan").notNull().default(0),
    namaPengguna: varchar("nama_pengguna", { length: 50 }),
    tglWktSimpan: datetime("tgl_wkt_simpan"),
  },
  (t) => [
    index("idx_htemp_toko_barang").on(t.idToko, t.idBarang),
    foreignKey({
      name: "fk_htemp_toko",
      columns: [t.idToko],
      foreignColumns: [saasToko.id],
    }),
    foreignKey({
      name: "fk_htemp_barang",
      columns: [t.idBarang],
      foreignColumns: [stronexBarang.id],
    }),
  ],
);

export const stronexHistoriHarga = mysqlTable(
  "stronex_histori_harga",
  {
    kdHistoriHarga: bigint("kd_histori_harga", { mode: "number" })
      .autoincrement()
      .primaryKey(),
    idToko: bigint("id_toko", { mode: "number" }).notNull(),
    idBarang: bigint("id_barang", { mode: "number" }).notNull(),
    tglPenetappan: datetime("tgl_penetappan"),
    hargaModal: decimal("harga_modal", { precision: 14, scale: 2 })
      .notNull()
      .default("0"),
    hargaJual: decimal("harga_jual", { precision: 14, scale: 2 })
      .notNull()
      .default("0"),
    disc: int("disc").notNull().default(0),
  },
  (t) => [
    index("idx_hhist_toko_barang").on(t.idToko, t.idBarang),
    foreignKey({
      name: "fk_hhist_toko",
      columns: [t.idToko],
      foreignColumns: [saasToko.id],
    }),
    foreignKey({
      name: "fk_hhist_barang",
      columns: [t.idBarang],
      foreignColumns: [stronexBarang.id],
    }),
  ],
);

/* ---------- Supplier & Penyetokan ---------- */

export const stronexSupplier = mysqlTable(
  "stronex_supplier",
  {
    id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
    idToko: bigint("id_toko", { mode: "number" }).notNull(),
    kdSuplier: varchar("kd_suplier", { length: 50 }).notNull(),
    namaSuplier: varchar("nama_suplier", { length: 150 }).notNull(),
    alamatSuplier: varchar("alamat_suplier", { length: 255 }),
    noTelpHp: varchar("no_telp_hp", { length: 14 }),
    tglWktSimpan: datetime("tgl_wkt_simpan"),
    tglWktEdit: datetime("tgl_wkt_edit"),
    namaPengguna: varchar("nama_pengguna", { length: 50 }),
  },
  (t) => [
    uniqueIndex("uq_supplier_toko_kd").on(t.idToko, t.kdSuplier),
    foreignKey({
      name: "fk_supplier_toko",
      columns: [t.idToko],
      foreignColumns: [saasToko.id],
    }),
  ],
);

export const stronexPenyetokkan = mysqlTable(
  "stronex_penyetokkan",
  {
    id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
    idToko: bigint("id_toko", { mode: "number" }).notNull(),
    kdPenyetokkan: varchar("kd_penyetokkan", { length: 50 }).notNull(),
    tglWktNyetok: datetime("tgl_wkt_nyetok"),
    usernameNyetok: varchar("username_nyetok", { length: 50 }),
    totalInputanNyetok: int("total_inputan_nyetok").notNull().default(0),
  },
  (t) => [
    uniqueIndex("uq_nyetok_toko_kd").on(t.idToko, t.kdPenyetokkan),
    foreignKey({
      name: "fk_nyetok_toko",
      columns: [t.idToko],
      foreignColumns: [saasToko.id],
    }),
  ],
);

export const stronexPenyetokkanDetail = mysqlTable(
  "stronex_penyetokkan_detail",
  {
    kdNyetokDetail: bigint("kd_nyetok_detail", { mode: "number" })
      .autoincrement()
      .primaryKey(),
    idToko: bigint("id_toko", { mode: "number" }).notNull(),
    idPenyetokkan: bigint("id_penyetokkan", { mode: "number" }).notNull(),
    kdPenyetokkan: varchar("kd_penyetokkan", { length: 50 }),
    idBarang: bigint("id_barang", { mode: "number" }).notNull(),
    kdBarang: varchar("kd_barang", { length: 25 }),
    qty: int("qty").notNull().default(0),
    stokTersisa: int("stok_tersisa").notNull().default(0),
    totalStok: int("total_stok").notNull().default(0),
    namaPengguna: varchar("nama_pengguna", { length: 50 }),
    tglWktInput: datetime("tgl_wkt_input"),
  },
  (t) => [
    index("idx_nyd_toko_header").on(t.idToko, t.idPenyetokkan),
    foreignKey({
      name: "fk_nyd_toko",
      columns: [t.idToko],
      foreignColumns: [saasToko.id],
    }),
    foreignKey({
      name: "fk_nyd_header",
      columns: [t.idPenyetokkan],
      foreignColumns: [stronexPenyetokkan.id],
    }),
    foreignKey({
      name: "fk_nyd_barang",
      columns: [t.idBarang],
      foreignColumns: [stronexBarang.id],
    }),
  ],
);

/* ---------- Transaksi Penjualan ---------- */

export const stronexPenjualan = mysqlTable(
  "stronex_penjualan",
  {
    id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
    idToko: bigint("id_toko", { mode: "number" }).notNull(),
    kdTansaksiJual: varchar("kd_tansaksi_jual", { length: 25 }).notNull(),
    tglWktTransaksi: datetime("tgl_wkt_transaksi"),
    deskripsi: varchar("deskripsi", { length: 255 }),
    usernameTransaksi: varchar("username_transaksi", { length: 50 }),
    totalQty: int("total_qty").notNull().default(0),
    subTotal: decimal("sub_total", { precision: 14, scale: 2 })
      .notNull()
      .default("0"),
    yangDibayar: decimal("yang_dibayar", { precision: 14, scale: 2 })
      .notNull()
      .default("0"),
    kembalian: decimal("kembalian", { precision: 14, scale: 2 })
      .notNull()
      .default("0"),
    jenisPembayaran: varchar("jenis_pembayaran", { length: 20 })
      .notNull()
      .default("TUNAI"),
  },
  (t) => [
    uniqueIndex("uq_penjualan_toko_kd").on(t.idToko, t.kdTansaksiJual),
    index("idx_penjualan_toko_tgl").on(t.idToko, t.tglWktTransaksi),
    foreignKey({
      name: "fk_jual_toko",
      columns: [t.idToko],
      foreignColumns: [saasToko.id],
    }),
  ],
);

export const stronexPenjualanDetail = mysqlTable(
  "stronex_penjualan_detail",
  {
    kdTransJualDetail: bigint("kd_trans_jual_detail", { mode: "number" })
      .autoincrement()
      .primaryKey(),
    idToko: bigint("id_toko", { mode: "number" }).notNull(),
    idPenjualan: bigint("id_penjualan", { mode: "number" }).notNull(),
    kdTansaksiJual: varchar("kd_tansaksi_jual", { length: 25 }),
    idBarang: bigint("id_barang", { mode: "number" }).notNull(),
    kdBarang: varchar("kd_barang", { length: 25 }),
    hargaModal: decimal("harga_modal", { precision: 14, scale: 2 })
      .notNull()
      .default("0"),
    hargaJual: decimal("harga_jual", { precision: 14, scale: 2 })
      .notNull()
      .default("0"),
    qty: int("qty").notNull().default(0),
    disc: int("disc").notNull().default(0),
    hargaDisc: decimal("harga_disc", { precision: 14, scale: 2 })
      .notNull()
      .default("0"),
    totalHargaJual: decimal("total_harga_jual", { precision: 14, scale: 2 })
      .notNull()
      .default("0"),
    namaPengguna: varchar("nama_pengguna", { length: 50 }),
    tglWaktuInput: datetime("tgl_waktu_input"),
  },
  (t) => [
    index("idx_jd_toko_header").on(t.idToko, t.idPenjualan),
    foreignKey({
      name: "fk_jd_toko",
      columns: [t.idToko],
      foreignColumns: [saasToko.id],
    }),
    foreignKey({
      name: "fk_jd_header",
      columns: [t.idPenjualan],
      foreignColumns: [stronexPenjualan.id],
    }),
    foreignKey({
      name: "fk_jd_barang",
      columns: [t.idBarang],
      foreignColumns: [stronexBarang.id],
    }),
  ],
);

/* ---------- Transaksi Pembelian ---------- */

export const stronexPembelian = mysqlTable(
  "stronex_pembelian",
  {
    id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
    idToko: bigint("id_toko", { mode: "number" }).notNull(),
    kdTansaksiBeli: varchar("kd_tansaksi_beli", { length: 50 }).notNull(),
    tglWktTransaksi: datetime("tgl_wkt_transaksi"),
    deskripsi: varchar("deskripsi", { length: 255 }),
    idSuplier: bigint("id_suplier", { mode: "number" }),
    usernameTransaksi: varchar("username_transaksi", { length: 50 }),
    totalQty: int("total_qty").notNull().default(0),
    subTotal: decimal("sub_total", { precision: 14, scale: 2 })
      .notNull()
      .default("0"),
    yangDibayar: decimal("yang_dibayar", { precision: 14, scale: 2 })
      .notNull()
      .default("0"),
    kembalian: decimal("kembalian", { precision: 14, scale: 2 })
      .notNull()
      .default("0"),
  },
  (t) => [
    uniqueIndex("uq_pembelian_toko_kd").on(t.idToko, t.kdTansaksiBeli),
    index("idx_pembelian_toko_tgl").on(t.idToko, t.tglWktTransaksi),
    foreignKey({
      name: "fk_beli_toko",
      columns: [t.idToko],
      foreignColumns: [saasToko.id],
    }),
    foreignKey({
      name: "fk_beli_supplier",
      columns: [t.idSuplier],
      foreignColumns: [stronexSupplier.id],
    }),
  ],
);

export const stronexPembelianDetail = mysqlTable(
  "stronex_pembelian_detail",
  {
    kdTransBeliDetail: bigint("kd_trans_beli_detail", { mode: "number" })
      .autoincrement()
      .primaryKey(),
    idToko: bigint("id_toko", { mode: "number" }).notNull(),
    idPembelian: bigint("id_pembelian", { mode: "number" }).notNull(),
    kdTansaksiBeli: varchar("kd_tansaksi_beli", { length: 50 }),
    idBarang: bigint("id_barang", { mode: "number" }).notNull(),
    kdBarang: varchar("kd_barang", { length: 25 }),
    hargaBeli: decimal("harga_beli", { precision: 14, scale: 2 })
      .notNull()
      .default("0"),
    qty: int("qty").notNull().default(0),
    disc: int("disc").notNull().default(0),
    hargaDisc: decimal("harga_disc", { precision: 14, scale: 2 })
      .notNull()
      .default("0"),
    totalHargaBeli: decimal("total_harga_beli", { precision: 14, scale: 2 })
      .notNull()
      .default("0"),
    namaPengguna: varchar("nama_pengguna", { length: 50 }),
    tglWaktuInput: datetime("tgl_waktu_input"),
  },
  (t) => [
    index("idx_bd_toko_header").on(t.idToko, t.idPembelian),
    foreignKey({
      name: "fk_bd_toko",
      columns: [t.idToko],
      foreignColumns: [saasToko.id],
    }),
    foreignKey({
      name: "fk_bd_header",
      columns: [t.idPembelian],
      foreignColumns: [stronexPembelian.id],
    }),
    foreignKey({
      name: "fk_bd_barang",
      columns: [t.idBarang],
      foreignColumns: [stronexBarang.id],
    }),
  ],
);

/* ---------- Biaya Operasional ---------- */

export const stronexPengeluaran = mysqlTable(
  "stronex_pengeluaran",
  {
    id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
    idToko: bigint("id_toko", { mode: "number" }).notNull(),
    tanggal: date("tanggal", { mode: "string" }).notNull(),
    kategori: varchar("kategori", { length: 20 }).notNull(),
    nominal: decimal("nominal", { precision: 14, scale: 2 })
      .notNull()
      .default("0"),
    keterangan: varchar("keterangan", { length: 255 }),
    metodeBayar: varchar("metode_bayar", { length: 20 })
      .notNull()
      .default("TUNAI"),
    namaPengguna: varchar("nama_pengguna", { length: 50 }),
    tglWktInput: datetime("tgl_wkt_input"),
  },
  (t) => [
    index("idx_pengeluaran_toko_tgl").on(t.idToko, t.tanggal),
    foreignKey({
      name: "fk_pengeluaran_toko",
      columns: [t.idToko],
      foreignColumns: [saasToko.id],
    }),
  ],
);

/* ---------- Histori Print ---------- */

const historiPrintCols = {
  id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
  idToko: bigint("id_toko", { mode: "number" }).notNull(),
  tglWktPrint: datetime("tgl_wkt_print"),
  usernamePrint: varchar("username_print", { length: 50 }),
};

export const stronexHistoriprintPemasukan = mysqlTable(
  "stronex_historiprint_pemasukan",
  {
    ...historiPrintCols,
    kdPrintMasuk: varchar("kd_print_masuk", { length: 25 }).notNull(),
    dariTanggal: date("dari_tanggal", { mode: "string" }).notNull(),
    sampaiTanggal: date("sampai_tanggal", { mode: "string" }).notNull(),
  },
  (t) => [
    uniqueIndex("uq_print_masuk_toko_kd").on(t.idToko, t.kdPrintMasuk),
    foreignKey({
      name: "fk_hp_masuk_toko",
      columns: [t.idToko],
      foreignColumns: [saasToko.id],
    }),
  ],
);

export const stronexHistoriprintPengeluaran = mysqlTable(
  "stronex_historiprint_pengeluaran",
  {
    ...historiPrintCols,
    kdPrintKeluar: varchar("kd_print_keluar", { length: 25 }).notNull(),
    dariTanggal: date("dari_tanggal", { mode: "string" }).notNull(),
    sampaiTanggal: date("sampai_tanggal", { mode: "string" }).notNull(),
  },
  (t) => [
    uniqueIndex("uq_print_keluar_toko_kd").on(t.idToko, t.kdPrintKeluar),
    foreignKey({
      name: "fk_hp_keluar_toko",
      columns: [t.idToko],
      foreignColumns: [saasToko.id],
    }),
  ],
);

export const stronexHistoriprintGantishift = mysqlTable(
  "stronex_historiprint_gantishift",
  {
    ...historiPrintCols,
    kdPrintGantiShift: varchar("kd_print_ganti_shift", {
      length: 25,
    }).notNull(),
  },
  (t) => [
    uniqueIndex("uq_print_shift_toko_kd").on(t.idToko, t.kdPrintGantiShift),
    foreignKey({
      name: "fk_hp_shift_toko",
      columns: [t.idToko],
      foreignColumns: [saasToko.id],
    }),
  ],
);

/* ============================== Tipe Inferensi ============================== */

export type SaasPaket = typeof saasPaket.$inferSelect;
export type SaasToko = typeof saasToko.$inferSelect;
export type SaasLangganan = typeof saasLangganan.$inferSelect;
export type SaasInvoice = typeof saasInvoice.$inferSelect;
export type SaasRekening = typeof saasRekening.$inferSelect;
export type SaasAdminPlatform = typeof saasAdminPlatform.$inferSelect;
export type SaasMenu = typeof saasMenu.$inferSelect;
export type IzinGrupMenu = typeof stronexGrupPenggunaHakAkses.$inferSelect;
export type Pengguna = typeof stronexPengguna.$inferSelect;
export type Barang = typeof stronexBarang.$inferSelect;
export type Penjualan = typeof stronexPenjualan.$inferSelect;
export type Pembelian = typeof stronexPembelian.$inferSelect;
export type Pengeluaran = typeof stronexPengeluaran.$inferSelect;
export type Supplier = typeof stronexSupplier.$inferSelect;
