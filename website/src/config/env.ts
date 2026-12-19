import { z } from "zod";

/**
 * Validasi ENV terpusat (Zod).
 *
 * - `envPublik`  : nilai `NEXT_PUBLIC_*` — aman dikirim ke browser
 *                  (di-inline Next.js, boleh dipakai komponen client).
 * - `envServer()` : nilai server-side (BACKEND_URL). Gagal cepat (throw)
 *   saat wajib tidak tersedia. Dipakai modul server saja (lib/backend.ts).
 */

const skemaPublik = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().min(1).default("STRONEX"),
  NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),
  NEXT_PUBLIC_TIMEZONE: z.string().min(1).default("Asia/Jakarta"),
  NEXT_PUBLIC_CONTACT_EMAIL: z.email().default("halo@stronex.id"),
});

export const envPublik = skemaPublik.parse({
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_TIMEZONE: process.env.NEXT_PUBLIC_TIMEZONE,
  NEXT_PUBLIC_CONTACT_EMAIL: process.env.NEXT_PUBLIC_CONTACT_EMAIL,
});

const skemaServer = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  /**
   * Alamat backend Go — frontend TIDAK punya koneksi database.
   * Dipakai: server components (lib/backend.ts) & proxy next.config.mjs.
   */
  BACKEND_URL: z.url().default("http://127.0.0.1:8080"),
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
