import { NextRequest, NextResponse } from "next/server";
import moment from "moment-timezone";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { mediasoftPengguna, saasAdminPlatform, saasToko } from "@/drizzle/schema";
import { SESSION_COOKIE, signToken, verifyPassword } from "@/lib/auth";
import { loginSchema } from "@/lib/validators/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, pesan: parsed.error.issues[0]?.message ?? "Data tidak valid" },
        { status: 400 },
      );
    }
    const { email, password } = parsed.data;

    /* ---- Coba akun PLATFORM superadmin dulu ---- */
    const admin = (
      await db
        .select()
        .from(saasAdminPlatform)
        .where(eq(saasAdminPlatform.email, email))
    )[0];
    if (admin) {
      if (!admin.statusAktif) {
        return NextResponse.json(
          { ok: false, pesan: "Akun tidak aktif." },
          { status: 403 },
        );
      }
      if (!(await verifyPassword(password, admin.kataSandi))) {
        return NextResponse.json(
          { ok: false, pesan: "Email atau password salah!" },
          { status: 401 },
        );
      }
      const token = signToken({
        userId: admin.id,
        tokoId: null,
        slug: null,
        email: admin.email,
        namaPengguna: "superadmin",
        namaLengkap: admin.nama,
        grup: "PLATFORM",
        role: "PLATFORM",
      });
      const res = NextResponse.json({
        ok: true,
        redirect: "/platform/dashboard",
      });
      res.cookies.set(SESSION_COOKIE, token, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
      return res;
    }

    /* ---- Akun user TOKO ---- */
    const user = (
      await db
        .select()
        .from(mediasoftPengguna)
        .where(eq(mediasoftPengguna.email, email))
    )[0];

    if (!user || !(await verifyPassword(password, user.kataSandi))) {
      return NextResponse.json(
        { ok: false, pesan: "Email atau password salah! Atau akun tidak aktif." },
        { status: 401 },
      );
    }
    if (user.statusUser !== "Aktif") {
      return NextResponse.json(
        { ok: false, pesan: "Akun tidak aktif. Hubungi pemilik toko." },
        { status: 403 },
      );
    }

    const toko = (
      await db.select().from(saasToko).where(eq(saasToko.id, user.idToko))
    )[0];

    // Update terakhir_login (pola sistem lama)
    await db
      .update(mediasoftPengguna)
      .set({ terakhirLogin: moment.tz("Asia/Jakarta").toDate() })
      .where(eq(mediasoftPengguna.id, user.id));

    const token = signToken({
      userId: user.id,
      tokoId: user.idToko,
      slug: toko?.slug ?? null,
      email: user.email,
      namaPengguna: user.namaPengguna,
      namaLengkap: user.namaLengkap ?? user.namaPengguna,
      grup: user.grup,
      role: "TOKO",
    });

    const res = NextResponse.json({ ok: true, redirect: "/pos/dashboard" });
    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    console.error("login error:", err);
    return NextResponse.json(
      { ok: false, pesan: "Terjadi kesalahan server." },
      { status: 500 },
    );
  }
}
