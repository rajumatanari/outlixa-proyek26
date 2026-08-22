import { NextRequest, NextResponse } from "next/server";
import { readFile } from "fs/promises";
import { ekstensiAman, mimeType, pathAman } from "@/lib/upload";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

/** Preflight CORS. */
export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

/**
 * GET /api/file/<kategori>/<namafile>
 * Dilayani dari folder upload_data/ (di luar public) dengan header CORS.
 * Contoh: /api/file/barang/1-BRG-0001-1724300000.jpg
 */
export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ path: string[] }> },
) {
  const { path: segmen } = await ctx.params;
  if (!segmen || segmen.length < 2) {
    return new NextResponse("Path tidak valid.", {
      status: 400,
      headers: CORS_HEADERS,
    });
  }
  const relatif = segmen.join("/");

  // Anti path-traversal
  const target = pathAman(relatif);
  if (!target) {
    return new NextResponse("Path tidak diizinkan.", {
      status: 403,
      headers: CORS_HEADERS,
    });
  }

  try {
    const buffer = await readFile(target);
    const ext = ekstensiAman(relatif) ?? "";
    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        ...CORS_HEADERS,
        "Content-Type": mimeType(ext),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new NextResponse("File tidak ditemukan.", {
      status: 404,
      headers: CORS_HEADERS,
    });
  }
}
