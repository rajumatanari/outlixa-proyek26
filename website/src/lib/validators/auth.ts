import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().min(1, "Email wajib diisi").email("Format email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    namaToko: z.string().trim().min(3, "Nama toko minimal 3 karakter").max(150),
    emailOwner: z.string().trim().email("Format email tidak valid"),
    namaLengkap: z.string().trim().min(3, "Nama lengkap minimal 3 karakter").max(50),
    password: z
      .string()
      .min(8, "Password minimal 8 karakter")
      .max(72, "Password maksimal 72 karakter"),
    konfirmasiPassword: z.string(),
  })
  .refine((d) => d.password === d.konfirmasiPassword, {
    message: "Konfirmasi password tidak sama",
    path: ["konfirmasiPassword"],
  });
export type RegisterInput = z.infer<typeof registerSchema>;

/** Slug url-safe dari nama toko. */
export function buatSlug(nama: string): string {
  return nama
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 70);
}
