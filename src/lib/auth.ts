import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { envServer } from "@/config/env";

export const SESSION_COOKIE = "ms_session";

export interface SessionPayload {
  userId: number;
  tokoId: number | null;
  slug: string | null;
  email: string;
  namaPengguna: string;
  namaLengkap: string;
  grup: string;
  role: "TOKO" | "PLATFORM";
}

function secret(): string {
  return envServer().JWT_SECRET;
}

/* ---------- Password ---------- */

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

/**
 * Chain enkripsi legacy sistem lama (kompatibel import user SQLite):
 * MD5 → SHA1 → SHA256 → SHA512 → SHA1 (hex lowercase berurutan).
 */
export function chainLegacyHash(input: string): string {
  let h = crypto.createHash("md5").update(input).digest("hex");
  h = crypto.createHash("sha1").update(h).digest("hex");
  h = crypto.createHash("sha256").update(h).digest("hex");
  h = crypto.createHash("sha512").update(h).digest("hex");
  return crypto.createHash("sha1").update(h).digest("hex");
}

/** True jika hash tersimpan berformat chain legacy (SHA1 hex 40 karakter). */
export function isLegacyHash(stored: string): boolean {
  return /^[a-f0-9]{40}$/i.test(stored);
}

/**
 * Verifikasi password: cek bcrypt dulu, lalu fallback chain legacy
 * (untuk user hasil import dari sistem lama).
 */
export async function verifyPassword(
  plain: string,
  stored: string,
): Promise<boolean> {
  if (isLegacyHash(stored)) {
    return chainLegacyHash(plain) === stored.toLowerCase();
  }
  try {
    return await bcrypt.compare(plain, stored);
  } catch {
    return false;
  }
}

/* ---------- JWT ---------- */

export function signToken(payload: SessionPayload): string {
  const expiresIn = envServer().JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"];
  return jwt.sign(payload, secret(), { expiresIn });
}

export function verifyToken(token: string): SessionPayload | null {
  try {
    const decoded = jwt.verify(token, secret());
    if (typeof decoded === "string") return null;
    return decoded as unknown as SessionPayload;
  } catch {
    return null;
  }
}

/* ---------- Cookie session (server) ---------- */

export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifyToken(token);
}
