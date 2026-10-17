import { relations } from "drizzle-orm";
import {
  outlixaBarang,
  outlixaGrupPengguna,
  outlixaGrupPenggunaHakAkses,
  outlixaHarga,
  outlixaPembelian,
  outlixaPembelianDetail,
  outlixaPenjualan,
  outlixaPenjualanDetail,
  outlixaPengguna,
  outlixaPenyetokkan,
  outlixaPenyetokkanDetail,
  saasInvoice,
  saasLangganan,
  saasToko,
} from "./schema";

export const tokoRelations = relations(saasToko, ({ many, one }) => ({
  pengguna: many(outlixaPengguna),
  grup: many(outlixaGrupPengguna),
  barang: many(outlixaBarang),
  penjualan: many(outlixaPenjualan),
  pembelian: many(outlixaPembelian),
  langganan: many(saasLangganan),
  invoice: many(saasInvoice),
}));

export const penggunaRelations = relations(outlixaPengguna, ({ one }) => ({
  toko: one(saasToko, {
    fields: [outlixaPengguna.idToko],
    references: [saasToko.id],
  }),
}));

export const grupRelations = relations(
  outlixaGrupPengguna,
  ({ one, many }) => ({
    toko: one(saasToko, {
      fields: [outlixaGrupPengguna.idToko],
      references: [saasToko.id],
    }),
    hakAkses: many(outlixaGrupPenggunaHakAkses),
  }),
);

export const grupHakAksesRelations = relations(
  outlixaGrupPenggunaHakAkses,
  ({ one }) => ({
    grup: one(outlixaGrupPengguna, {
      fields: [outlixaGrupPenggunaHakAkses.idGrup],
      references: [outlixaGrupPengguna.id],
    }),
  }),
);

export const barangRelations = relations(outlixaBarang, ({ one, many }) => ({
  toko: one(saasToko, {
    fields: [outlixaBarang.idToko],
    references: [saasToko.id],
  }),
  hargaAktif: one(outlixaHarga, {
    fields: [outlixaBarang.id],
    references: [outlixaHarga.idBarang],
  }),
  detailJual: many(outlixaPenjualanDetail),
  detailBeli: many(outlixaPembelianDetail),
  detailNyetok: many(outlixaPenyetokkanDetail),
}));

export const hargaRelations = relations(outlixaHarga, ({ one }) => ({
  barang: one(outlixaBarang, {
    fields: [outlixaHarga.idBarang],
    references: [outlixaBarang.id],
  }),
}));

export const penjualanRelations = relations(
  outlixaPenjualan,
  ({ many }) => ({
    detail: many(outlixaPenjualanDetail),
  }),
);

export const penjualanDetailRelations = relations(
  outlixaPenjualanDetail,
  ({ one }) => ({
    penjualan: one(outlixaPenjualan, {
      fields: [outlixaPenjualanDetail.idPenjualan],
      references: [outlixaPenjualan.id],
    }),
    barang: one(outlixaBarang, {
      fields: [outlixaPenjualanDetail.idBarang],
      references: [outlixaBarang.id],
    }),
  }),
);

export const pembelianRelations = relations(
  outlixaPembelian,
  ({ many }) => ({
    detail: many(outlixaPembelianDetail),
  }),
);

export const pembelianDetailRelations = relations(
  outlixaPembelianDetail,
  ({ one }) => ({
    pembelian: one(outlixaPembelian, {
      fields: [outlixaPembelianDetail.idPembelian],
      references: [outlixaPembelian.id],
    }),
    barang: one(outlixaBarang, {
      fields: [outlixaPembelianDetail.idBarang],
      references: [outlixaBarang.id],
    }),
  }),
);

export const penyetokkanRelations = relations(
  outlixaPenyetokkan,
  ({ many }) => ({
    detail: many(outlixaPenyetokkanDetail),
  }),
);

export const penyetokkanDetailRelations = relations(
  outlixaPenyetokkanDetail,
  ({ one }) => ({
    penyetokkan: one(outlixaPenyetokkan, {
      fields: [outlixaPenyetokkanDetail.idPenyetokkan],
      references: [outlixaPenyetokkan.id],
    }),
    barang: one(outlixaBarang, {
      fields: [outlixaPenyetokkanDetail.idBarang],
      references: [outlixaBarang.id],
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
