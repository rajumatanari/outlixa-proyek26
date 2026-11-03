import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/constants/session";

/*
Frontend murni: proxy cuma cek KEHADIRAN cookie sesi (verifikasi
token & peran dilakukan backend via /api/auth/me dari layout/halaman —
lib/backend.ts). Frontend tidak menyimpan JWT_SECRET.
(Eks middleware.ts — Next 16 mengganti konvensi middleware -> proxy.)
*/

const PROTECTED_PREFIXES = ["/pos", "/platform", "/billing"];

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const adaSesi = Boolean(req.cookies.get(SESSION_COOKIE)?.value);

  const butuhAuth = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));
  if (butuhAuth && !adaSesi) {
    const tujuan =
      pathname.startsWith("/platform") ? "/masuk-pengelola" : "/login";
    const url = new URL(tujuan, req.url);
    if (tujuan === "/login") url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }

  // User login menyisip halaman auth: biarkan tampil (login/register page
  // menawarkan tombol ke dasbor); verifikasi peran tetap server-side.
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/pos/:path*",
    "/platform/:path*",
    "/billing/:path*",
    "/login",
    "/register",
  ],
};
