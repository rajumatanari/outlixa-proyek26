import { config as loadEnv } from "dotenv";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { envServer } from "@/config/env";
import * as schema from "@/drizzle/schema";

loadEnv({ path: ".env" });
loadEnv({ path: process.env.NODE_ENV === "production" ? ".env.production" : ".env.development" });
loadEnv({ path: ".env.local", override: true });

const env = envServer();

const globalForDb = globalThis as unknown as {
  mysqlPool?: mysql.Pool;
};

export const pool =
  globalForDb.mysqlPool ??
  mysql.createPool({
    uri: env.DATABASE_URL,
    connectionLimit: 10,
    timezone: "Z",
    charset: "utf8mb4_unicode_ci",
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.mysqlPool = pool;
}

export const db = drizzle(pool, { schema, mode: "default" });
export type Db = typeof db;
