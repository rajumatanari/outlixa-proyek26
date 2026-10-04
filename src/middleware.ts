import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { SESSION_COOKIE } from "@/lib/constants/session";

const PROTECTED_PREFIXES = ["/pos", "/platform", "/billing"];
const AUTH_PAGES = ["/login", "/register"];

async function verifyEdge(token: string) {
  try {
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret || jwtSecret.length < 16) {
      throw new Error("JWT_SECRET belum diisi atau terlalu pendek");
    }
    const secretKey = new TextEncoder().encode(jwtSecret);
    const { payload } = await jwtVerify(token, secretKey);
    return payload as unknown as {
      role?: string;
      slug?: string | null;
    };
  } catch {
    return null;
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verifyEdge(token) : null;

  const butuhAuth = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));

  if (butuhAuth && !session) {
    const url = new URL("/login", req.url);
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }

  // Tenant yang ter-suspend/lock tetap boleh /pos & /billing (ditangani layout),
  // tapi platform area hanya untuk role PLATFORM.
  if (pathname.startsWith("/platform") && session?.role !== "PLATFORM") {
    return NextResponse.redirect(new URL("/", req.url));
  }
  if (pathname.startsWith("/pos") && session?.role === "PLATFORM") {
    return NextResponse.redirect(new URL("/platform/dashboard", req.url));
  }

  if (AUTH_PAGES.includes(pathname) && session) {
    const target =
      session.role === "PLATFORM" ? "/platform/dashboard" : "/pos/dashboard";
    return NextResponse.redirect(new URL(target, req.url));
  }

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
