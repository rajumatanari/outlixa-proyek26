import { z } from "zod";

export const satuanSchema = z.object({
  namaSatuan: z.string().trim().min(1, "Nama satuan wajib diisi").max(30),
});
export type SatuanInput = z.infer<typeof satuanSchema>;

export const kategoriSchema = z.object({
  kategoriBarang: z.string().trim().min(1, "Nama kategori wajib diisi").max(50),
});
export type KategoriInput = z.infer<typeof kategoriSchema>;

export const supplierSchema = z.object({
  namaSuplier: z.string().trim().min(2, "Nama supplier minimal 2 karakter").max(150),
  alamatSuplier: z.string().trim().max(255).or(z.literal("")),
  noTelpHp: z
    .string()
    .trim()
    .max(14, "Nomor telepon maksimal 14 digit")
    .regex(/^[0-9+\-]*$/, "Hanya angka, + dan -")
    .or(z.literal("")),
});
export type SupplierInput = z.infer<typeof supplierSchema>;

export const barangSchema = z.object({
  namaBarang: z.string().trim().min(2, "Nama barang minimal 2 karakter").max(150),
  deskripsiBarang: z.string().trim().max(255).or(z.literal("")),
  kdSatuan: z.string().min(1, "Satuan wajib dipilih"),
  kdKategoriBarang: z.string().optional(),
  stokAwal: z.number().int().min(0).default(0),
  fotoBarang: z.string().nullable().optional(),
});
export type BarangInput = z.infer<typeof barangSchema>;

export const izinGuardSchema = z.object({
  menuCode: z.string().trim().min(1),
  aksi: z.enum(["simpan", "ubah", "hapus"]),
});
