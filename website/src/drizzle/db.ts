import path from "node:path";
import { fileURLToPath } from "node:url";
import { config as loadEnv } from "dotenv";
import mysql from "mysql2/promise";
import { drizzle } from "drizzle-orm/mysql2";
import * as schema from "./schema";

/*
Koneksi DB — HANYA untuk alat database lokal (seed/push/studio).
Aplikasi frontend (Next.js runtime) TIDAK memakai file ini; semua data
lewat backend Go (src/lib/backend.ts + env BACKEND_URL).
*/

const here = path.dirname(fileURLToPath(import.meta.url));
loadEnv({ path: path.resolve(here, "../../../backend_go/.env") });

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL tidak ditemukan — isi backend_go/.env (lihat backend_go/.env.example)",
  );
}

export const pool = mysql.createPool({
  uri: process.env.DATABASE_URL,
  timezone: "Z",       // paritas backend Node/Go: kolom DT dibaca UTC
  connectionLimit: 10,
  multipleStatements: false,
});

export const db = drizzle(pool, { schema, mode: "default" });
