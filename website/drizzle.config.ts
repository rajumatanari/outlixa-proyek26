import { config as loadEnv } from "dotenv";
import { defineConfig } from "drizzle-kit";

// Credensial DB kini hafalan database (backend_go/.env); file website
// .env.development/.env.production murni frontend (tanpa DATABASE_URL).
loadEnv({ path: ".env" });
loadEnv({ path: "../backend_go/.env" });
loadEnv({ path: ".env.local", override: true });

// drizzle-kit hanya butuh DATABASE_URL — validasi sempit.
if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL tidak ditemukan — isi backend_go/.env (lihat backend_go/.env.example)",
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
