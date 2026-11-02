import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { envServer } from "@/config/env";
import { SESSION_COOKIE } from "@/lib/constants/session";

/**
 * Jembatan data server → backend Go (frontend murni, tanpa akses DB).
 *
 * Alamat backend TIDAK di-hardcode: selalu dari `BACKEND_URL` pada
 * env file (.env.development / .env.production) via config/env.ts.
 * Cookie sesi Georg diteruskan (same-origin proxy? tidak — sini langsung
 * ke backend, cookie ms_session sama yang dipakai Next).
 */

export interface Izin {
  tampil: boolean;
  simpan: boolean;
  ubah: boolean;
  hapus: boolean;
}

export interface MenuNode {
  id: number;
  kode: string;
  label: string;
  ikon: string;
  url: string | null;
  anak: MenuNode[];
}

export interface InfoLangganan {
  status: "OK" | "READ_ONLY" | "LOCKED" | "SUSPENDED";
  namaPaket: string | null;
  tglBerakhir: string | null;
  sisaHari: number | null;
  pesan: string | null;
}

export interface Sesi {
  userId: number;
  tokoId: number | null;
  slug: string | null;
  email: string;
  namaPengguna: string;
  namaLengkap: string;
  grup: string;
  role: "TOKO" | "PLATFORM";
  toko?: { id: number; slug: string; namaToko: string } | null;
  izin?: Record<string, Izin> | null;
  langganan?: InfoLangganan | null;
}

/* ---------- inti fetch ---------- */

const dasar = envServer().BACKEND_URL;

async function ambil<T>(path: string, beriKuki: boolean): Promise<T | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  const head: HeadersInit = {};
  if (beriKuki && token) head["Cookie"] = `${SESSION_COOKIE}=${token}`;

  try {
    const res = await fetch(`${dasar}${path}`, {
      headers: head,
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json: unknown = await res.json();
    if (
      typeof json !== "object" ||
      json === null ||
      !(json as { ok?: boolean }).ok
    )
      return null;
    return (json as { data: T }).data;
  } catch {
    return null;
  }
}

/* ---------- sesi & guard halaman ---------- */

/** Sesi dari /api/auth/me (null = tak ada/invalid). */
export function sesiLayanan(): Promise<Sesi | null> {
  return ambil<Sesi>("/api/auth/me", true);
}

/**
 * Guard halaman POS: wajib sesi TOKO.
 * PLATFORM diarahkan ke dasbor platform.
 */
export async function sesiPos(): Promise<Sesi> {
  const s = await sesiLayanan();
  if (!s) redirect("/login?redirect=/pos/dashboard");
  if (s.role === "PLATFORM") redirect("/platform/dashboard");
  return s as Sesi;
}

/** Guard POS + izin tampil satu kode menu; tanpa izin → balik (fallback). */
export async function sesiPosMenu(
  kodeMenu: string,
  balik = "/pos/dashboard",
): Promise<Sesi> {
  const s = await sesiPos();
  if (!s.izin?.[kodeMenu]?.tampil) redirect(balik);
  return s;
}

/** Guard halaman platform: wajib sesi PLATFORM. */
export async function sesiPlatform(balik = "/platform/dashboard"): Promise<Sesi> {
  const s = await sesiLayanan();
  if (!s) redirect(`/login?redirect=${balik}`);
  if (s.role !== "PLATFORM") redirect("/pos/dashboard");
  return s as Sesi;
}

/** GET JSON dari backend dengan cookie sesi (server component). */
export function apiGet<T>(path: string): Promise<T | null> {
  return ambil<T>(path, true);
}

/** GET JSON publik (tanpa cookie) — mis. /api/paket untuk /pricing. */
export function apiGetPublik<T>(path: string): Promise<T | null> {
  return ambil<T>(path, false);
}

/** Default langganan bilai /api/auth/me gagal memuat. */
export function langgananHome(): InfoLangganan {
  return {
    status: "OK",
    namaPaket: null,
    tglBerakhir: null,
    sisaHari: null,
    pesan: null,
  };
}
