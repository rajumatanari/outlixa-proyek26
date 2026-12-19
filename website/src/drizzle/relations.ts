import { relations } from "drizzle-orm";
import {
  stronexBarang,
  stronexGrupPengguna,
  stronexGrupPenggunaHakAkses,
  stronexHarga,
  stronexPembelian,
  stronexPembelianDetail,
  stronexPenjualan,
  stronexPenjualanDetail,
  stronexPengguna,
  stronexPenyetokkan,
  stronexPenyetokkanDetail,
  saasInvoice,
  saasLangganan,
  saasToko,
} from "./schema";

export const tokoRelations = relations(saasToko, ({ many, one }) => ({
  pengguna: many(stronexPengguna),
  grup: many(stronexGrupPengguna),
  barang: many(stronexBarang),
  penjualan: many(stronexPenjualan),
  pembelian: many(stronexPembelian),
  langganan: many(saasLangganan),
  invoice: many(saasInvoice),
}));

export const penggunaRelations = relations(stronexPengguna, ({ one }) => ({
  toko: one(saasToko, {
    fields: [stronexPengguna.idToko],
    references: [saasToko.id],
  }),
}));

export const grupRelations = relations(
  stronexGrupPengguna,
  ({ one, many }) => ({
    toko: one(saasToko, {
      fields: [stronexGrupPengguna.idToko],
      references: [saasToko.id],
    }),
    hakAkses: many(stronexGrupPenggunaHakAkses),
  }),
);

export const grupHakAksesRelations = relations(
  stronexGrupPenggunaHakAkses,
  ({ one }) => ({
    grup: one(stronexGrupPengguna, {
      fields: [stronexGrupPenggunaHakAkses.idGrup],
      references: [stronexGrupPengguna.id],
    }),
  }),
);

export const barangRelations = relations(stronexBarang, ({ one, many }) => ({
  toko: one(saasToko, {
    fields: [stronexBarang.idToko],
    references: [saasToko.id],
  }),
  hargaAktif: one(stronexHarga, {
    fields: [stronexBarang.id],
    references: [stronexHarga.idBarang],
  }),
  detailJual: many(stronexPenjualanDetail),
  detailBeli: many(stronexPembelianDetail),
  detailNyetok: many(stronexPenyetokkanDetail),
}));

export const hargaRelations = relations(stronexHarga, ({ one }) => ({
  barang: one(stronexBarang, {
    fields: [stronexHarga.idBarang],
    references: [stronexBarang.id],
  }),
}));

export const penjualanRelations = relations(
  stronexPenjualan,
  ({ many }) => ({
    detail: many(stronexPenjualanDetail),
  }),
);

export const penjualanDetailRelations = relations(
  stronexPenjualanDetail,
  ({ one }) => ({
    penjualan: one(stronexPenjualan, {
      fields: [stronexPenjualanDetail.idPenjualan],
      references: [stronexPenjualan.id],
    }),
    barang: one(stronexBarang, {
      fields: [stronexPenjualanDetail.idBarang],
      references: [stronexBarang.id],
    }),
  }),
);

export const pembelianRelations = relations(
  stronexPembelian,
  ({ many }) => ({
    detail: many(stronexPembelianDetail),
  }),
);

export const pembelianDetailRelations = relations(
  stronexPembelianDetail,
  ({ one }) => ({
    pembelian: one(stronexPembelian, {
      fields: [stronexPembelianDetail.idPembelian],
      references: [stronexPembelian.id],
    }),
    barang: one(stronexBarang, {
      fields: [stronexPembelianDetail.idBarang],
      references: [stronexBarang.id],
    }),
  }),
);

export const penyetokkanRelations = relations(
  stronexPenyetokkan,
  ({ many }) => ({
    detail: many(stronexPenyetokkanDetail),
  }),
);

export const penyetokkanDetailRelations = relations(
  stronexPenyetokkanDetail,
  ({ one }) => ({
    penyetokkan: one(stronexPenyetokkan, {
      fields: [stronexPenyetokkanDetail.idPenyetokkan],
      references: [stronexPenyetokkan.id],
    }),
    barang: one(stronexBarang, {
      fields: [stronexPenyetokkanDetail.idBarang],
      references: [stronexBarang.id],
    }),
  }),
);

export const langgananRelations = relations(saasLangganan, ({ one }) => ({
  toko: one(saasToko, {
    fields: [saasLangganan.idToko],
    references: [saasToko.id],
  }),
}));

export const invoiceRelations = relations(saasInvoice, ({ one }) => ({
  toko: one(saasToko, {
    fields: [saasInvoice.idToko],
    references: [saasToko.id],
  }),
}));
