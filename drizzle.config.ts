import { config as loadEnv } from "dotenv";
import { defineConfig } from "drizzle-kit";

loadEnv({ path: ".env" });
loadEnv({ path: process.env.NODE_ENV === "production" ? ".env.production" : ".env.development" });
loadEnv({ path: ".env.local", override: true });

// drizzle-kit hanya butuh DATABASE_URL — validasi sempit, jangan tarik var server lain.
if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL tidak ditemukan. Isi .env.development (dev) atau .env.production (prod) — lihat .env.example",
  );
}

export default defineConfig({
  schema: "./src/drizzle/schema.ts",
  out: "./drizzle/migrations",
  dialect: "mysql",
  dbCredentials: { url: process.env.DATABASE_URL },
  verbose: true,
  strict: false,
});
