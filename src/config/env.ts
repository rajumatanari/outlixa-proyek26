import { z } from "zod";

/**
 * Validasi ENV terpusat (Zod).
 *
 * - `envPublik`  : nilai `NEXT_PUBLIC_*` — aman dikirim ke browser
 *                  (di-inline Next.js, boleh dipakai komponen client).
 * - `envServer()` : nilai server-side. Gagal cepat (throw) saat wajib
 *   tidak tersedia. Dipanggil dari modul server saja (db, auth, route).
 */

const skemaPublik = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().min(1).default("Outlixa"),
  NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),
  NEXT_PUBLIC_TIMEZONE: z.string().min(1).default("Asia/Jakarta"),
});

export const envPublik = skemaPublik.parse({
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_TIMEZONE: process.env.NEXT_PUBLIC_TIMEZONE,
});

const skemaServer = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  APP_NAME: z.string().min(1).default("Outlixa"),
  APP_URL: z.url().default("http://localhost:3000"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL wajib diisi"),
  JWT_SECRET: z.string().min(16, "JWT_SECRET minimal 16 karakter"),
  JWT_EXPIRES_IN: z.string().min(1).default("7d"),
  TRIAL_DAYS: z.coerce.number().int().positive().default(14),
  CRON_SECRET: z.string().default(""),
  UPLOAD_PATH: z.string().min(1).default("upload_data"),
  MAX_UPLOAD_SIZE: z.coerce.number().int().positive().default(3 * 1024 * 1024),
});

export type EnvServer = z.infer<typeof skemaServer>;

let cache: EnvServer | null = null;

/** Validasi ENV server. Throw berisi daftar variabel bermasalah jika gagal. */
export function envServer(): EnvServer {
  if (cache) return cache;
  const hasil = skemaServer.safeParse(process.env);
  if (!hasil.success) {
    const detail = hasil.error.issues
      .map((i) => `- ${i.path.join(".") || "(root)"}: ${i.message}`)
      .join("\n");
    throw new Error(`ENV tidak valid:\n${detail}`);
  }
  cache = hasil.data;
  return cache;
}
