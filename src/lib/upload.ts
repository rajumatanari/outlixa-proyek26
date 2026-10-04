import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { envServer } from "@/config/env";

/**
 * Penyimpanan file upload yang aman (plan.md DoD #12):
 * - Folder root `upload_data/`, DI LUAR `public/` sehingga tak bisa diakses URL statis.
 * - Dikelompokkan per kategori: upload_data/barang/, upload_data/bukti-bayar/, dst.
 * - DB hanya menyimpan path relatif, mis. "barang/1-BRG-0001-1724300000.jpg".
 * - Dilayani via API /api/file/** (validasi anti-traversal + CORS).
 */
export const ROOT_UPLOAD = path.join(process.cwd(), envServer().UPLOAD_PATH);

const EKSTENSI_DIIZINKAN = ["jpg", "jpeg", "png", "webp", "pdf"];
const MAKS_BYTE = envServer().MAX_UPLOAD_SIZE;

export function ekstensiAman(namaFile: string): string | null {
  const ext = namaFile.split(".").pop()?.toLowerCase() ?? "";
  return EKSTENSI_DIIZINKAN.includes(ext) ? ext : null;
}

/**
 * Simpan file ke upload_data/<subFolder>/ dan kembalikan path relatif
 * untuk disimpan di database. Null jika file tidak valid.
 */
export async function simpanFileUpload(
  subFolder: string,
  file: File,
  namaDasar: string,
): Promise<string | null> {
  const ext = ekstensiAman(file.name);
  if (!ext) return null;
  if (file.size > MAKS_BYTE) return null;
  if (subFolder.includes("..") || subFolder.startsWith("/")) return null;

  const dir = path.join(ROOT_UPLOAD, subFolder);
  await mkdir(dir, { recursive: true });

  const nama = `${namaDasar.replace(/[^a-zA-Z0-9-_]/g, "")}-${Date.now()}.${ext}`;
  await writeFile(path.join(dir, nama), Buffer.from(await file.arrayBuffer()));
  return `${subFolder}/${nama}`;
}

/** Validasi path relatif agar tidak keluar dari folder upload_data (anti-traversal). */
export function pathAman(relatif: string): string | null {
  const target = path.resolve(ROOT_UPLOAD, relatif);
  if (!target.startsWith(ROOT_UPLOAD + path.sep)) return null;
  return target;
}

/** MIME type berdasarkan ekstensi. */
export function mimeType(ext: string): string {
  const map: Record<string, string> = {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
    gif: "image/gif",
    pdf: "application/pdf",
  };
  return map[ext.toLowerCase()] ?? "application/octet-stream";
}
