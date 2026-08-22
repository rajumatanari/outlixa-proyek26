import { relations } from "drizzle-orm";
import {
  mediasoftBarang,
  mediasoftGrupPengguna,
  mediasoftGrupPenggunaHakAkses,
  mediasoftHarga,
  mediasoftPembelian,
  mediasoftPembelianDetail,
  mediasoftPenjualan,
  mediasoftPenjualanDetail,
  mediasoftPengguna,
  mediasoftPenyetokkan,
  mediasoftPenyetokkanDetail,
  saasInvoice,
  saasLangganan,
  saasToko,
} from "./schema";

export const tokoRelations = relations(saasToko, ({ many, one }) => ({
  pengguna: many(mediasoftPengguna),
  grup: many(mediasoftGrupPengguna),
  barang: many(mediasoftBarang),
  penjualan: many(mediasoftPenjualan),
  pembelian: many(mediasoftPembelian),
  langganan: many(saasLangganan),
  invoice: many(saasInvoice),
}));

export const penggunaRelations = relations(mediasoftPengguna, ({ one }) => ({
  toko: one(saasToko, {
    fields: [mediasoftPengguna.idToko],
    references: [saasToko.id],
  }),
}));

export const grupRelations = relations(
  mediasoftGrupPengguna,
  ({ one, many }) => ({
    toko: one(saasToko, {
      fields: [mediasoftGrupPengguna.idToko],
      references: [saasToko.id],
    }),
    hakAkses: many(mediasoftGrupPenggunaHakAkses),
  }),
);

export const grupHakAksesRelations = relations(
  mediasoftGrupPenggunaHakAkses,
  ({ one }) => ({
    grup: one(mediasoftGrupPengguna, {
      fields: [mediasoftGrupPenggunaHakAkses.idGrup],
      references: [mediasoftGrupPengguna.id],
    }),
  }),
);

export const barangRelations = relations(mediasoftBarang, ({ one, many }) => ({
  toko: one(saasToko, {
    fields: [mediasoftBarang.idToko],
    references: [saasToko.id],
  }),
  hargaAktif: one(mediasoftHarga, {
    fields: [mediasoftBarang.id],
    references: [mediasoftHarga.idBarang],
  }),
  detailJual: many(mediasoftPenjualanDetail),
  detailBeli: many(mediasoftPembelianDetail),
  detailNyetok: many(mediasoftPenyetokkanDetail),
}));

export const hargaRelations = relations(mediasoftHarga, ({ one }) => ({
  barang: one(mediasoftBarang, {
    fields: [mediasoftHarga.idBarang],
    references: [mediasoftBarang.id],
  }),
}));

export const penjualanRelations = relations(
  mediasoftPenjualan,
  ({ many }) => ({
    detail: many(mediasoftPenjualanDetail),
  }),
);

export const penjualanDetailRelations = relations(
  mediasoftPenjualanDetail,
  ({ one }) => ({
    penjualan: one(mediasoftPenjualan, {
      fields: [mediasoftPenjualanDetail.idPenjualan],
      references: [mediasoftPenjualan.id],
    }),
    barang: one(mediasoftBarang, {
      fields: [mediasoftPenjualanDetail.idBarang],
      references: [mediasoftBarang.id],
    }),
  }),
);

export const pembelianRelations = relations(
  mediasoftPembelian,
  ({ many }) => ({
    detail: many(mediasoftPembelianDetail),
  }),
);

export const pembelianDetailRelations = relations(
  mediasoftPembelianDetail,
  ({ one }) => ({
    pembelian: one(mediasoftPembelian, {
      fields: [mediasoftPembelianDetail.idPembelian],
      references: [mediasoftPembelian.id],
    }),
    barang: one(mediasoftBarang, {
      fields: [mediasoftPembelianDetail.idBarang],
      references: [mediasoftBarang.id],
    }),
  }),
);

export const penyetokkanRelations = relations(
  mediasoftPenyetokkan,
  ({ many }) => ({
    detail: many(mediasoftPenyetokkanDetail),
  }),
);

export const penyetokkanDetailRelations = relations(
  mediasoftPenyetokkanDetail,
  ({ one }) => ({
    penyetokkan: one(mediasoftPenyetokkan, {
      fields: [mediasoftPenyetokkanDetail.idPenyetokkan],
      references: [mediasoftPenyetokkan.id],
    }),
    barang: one(mediasoftBarang, {
      fields: [mediasoftPenyetokkanDetail.idBarang],
      references: [mediasoftBarang.id],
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
