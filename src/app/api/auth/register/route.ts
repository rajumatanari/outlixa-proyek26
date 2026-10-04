import { NextRequest, NextResponse } from "next/server";
import moment from "moment-timezone";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  mediasoftGrupPengguna,
  mediasoftGrupPenggunaHakAkses,
  mediasoftIdentitas,
  mediasoftPengguna,
  saasLangganan,
  saasPaket,
  saasToko,
} from "@/drizzle/schema";
import { hashPassword, signToken, SESSION_COOKIE } from "@/lib/auth";
import { envPublik, envServer } from "@/config/env";
import { MENU_CODES } from "@/lib/constants/menu";
import { buatSlug, registerSchema } from "@/lib/validators/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, pesan: parsed.error.issues[0]?.message ?? "Data tidak valid" },
        { status: 400 },
      );
    }
    const { namaToko, emailOwner, namaLengkap, password } = parsed.data;

    // Email harus unik global
    const emailDipakai = await db
      .select()
      .from(mediasoftPengguna)
      .where(eq(mediasoftPengguna.email, emailOwner));
    if (emailDipakai.length > 0) {
      return NextResponse.json(
        { ok: false, pesan: "Email sudah terdaftar. Gunakan email lain." },
        { status: 409 },
      );
    }

    // Slug unik
    let slug = buatSlug(namaToko) || "toko";
    for (let i = 0; i < 20; i++) {
      const ada = await db.select().from(saasToko).where(eq(saasToko.slug, slug));
      if (ada.length === 0) break;
      slug = `${buatSlug(namaToko)}-${Math.floor(Math.random() * 900 + 100)}`;
    }

    const now = moment.tz(envPublik.NEXT_PUBLIC_TIMEZONE).toDate();
    const trialEnd = moment
      .tz(envPublik.NEXT_PUBLIC_TIMEZONE)
      .add(envServer().TRIAL_DAYS, "days")
      .toDate();

    // 1. Toko (tenant) → ambil ulang via slug unik
    await db.insert(saasToko).values({
      slug,
      namaToko,
      emailOwner,
      status: "TRIAL",
      trialSampai: trialEnd,
      dibuatPada: now,
    });
    const toko = (
      await db.select().from(saasToko).where(eq(saasToko.slug, slug))
    )[0];
    if (!toko) {
      return NextResponse.json(
        { ok: false, pesan: "Gagal membuat data toko." },
        { status: 500 },
      );
    }

    // 2. Owner → ambil ulang via email unik
    await db.insert(mediasoftPengguna).values({
      idToko: toko.id,
      namaPengguna: "owner",
      email: emailOwner,
      kataSandi: await hashPassword(password),
      namaLengkap,
      grup: "Developer",
      tglWktSimpan: now,
      statusUser: "Aktif",
    });
    const owner = (
      await db
        .select()
        .from(mediasoftPengguna)
        .where(eq(mediasoftPengguna.email, emailOwner))
    )[0];
    if (!owner) {
      return NextResponse.json(
        { ok: false, pesan: "Gagal membuat akun pemilik." },
        { status: 500 },
      );
    }

    // 3. Grup default + hak akses (pola sistem lama; owner masuk Developer = full)
    const NAMA_GRUP_DEFAULT = ["Developer", "admin", "OP", "KASIR"];
    await db.insert(mediasoftGrupPengguna).values(
      NAMA_GRUP_DEFAULT.map((g) => ({ idToko: toko.id, namaGrup: g })),
    );
    const grupRows = await db
      .select()
      .from(mediasoftGrupPengguna)
      .where(eq(mediasoftGrupPengguna.idToko, toko.id));

    for (const g of grupRows) {
      await db.insert(mediasoftGrupPenggunaHakAkses).values(
        MENU_CODES.map((m) => ({
          idToko: toko.id,
          idGrup: g.id,
          menuCode: m,
          status: "True",
        })),
      );
    }

    // 4. Identitas toko awal
    await db.insert(mediasoftIdentitas).values({
      idToko: toko.id,
      namatoko: namaToko,
      alamatemailowner: emailOwner,
    });

    // 5. Langganan TRIAL paket PRO
    const pro = (
      await db.select().from(saasPaket).where(eq(saasPaket.kodePaket, "PRO"))
    )[0];
    if (pro) {
      await db.insert(saasLangganan).values({
        idToko: toko.id,
        idPaket: pro.id,
        tglMulai: now.toISOString().slice(0, 10),
        tglBerakhir: trialEnd.toISOString().slice(0, 10),
        status: "TRIAL",
      });
    }

    // 6. Sesi otomatis
    const token = signToken({
      userId: owner.id,
      tokoId: toko.id,
      slug: toko.slug,
      email: emailOwner,
      namaPengguna: "owner",
      namaLengkap,
      grup: "Developer",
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
    console.error("register error:", err);
    return NextResponse.json(
      { ok: false, pesan: "Terjadi kesalahan server." },
      { status: 500 },
    );
  }
}
