import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { cekIzin } from "@/lib/menu";
import { cekLangganan } from "@/lib/tenant";

interface GuardHasil {
  error?: NextResponse;
  tokoId?: number;
  grup?: string;
  sessionUserId?: number;
}

/**
 * Enforcement langganan (plan.md §6):
 * - SUSPENDED / LOCKED  → semua aksi diblokir KECUALI modul billing
 * - READ_ONLY           → transaksi & perubahan data dikunci
 */
async function guardLangganan(
  tokoId: number,
  menuCode: string,
): Promise<NextResponse | null> {
  const langganan = await cekLangganan(tokoId);
  if (
    (langganan.status === "SUSPENDED" || langganan.status === "LOCKED") &&
    menuCode !== "nav_billing"
  ) {
    return NextResponse.json(
      {
        ok: false,
        pesan:
          langganan.pesan ??
          "Akun toko terkunci. Silakan perpanjang langganan di menu Billing.",
        statusLangganan: langganan.status,
      },
      { status: 403 },
    );
  }
  if (langganan.status === "READ_ONLY" && menuCode !== "nav_billing") {
    return NextResponse.json(
      {
        ok: false,
        pesan:
          langganan.pesan ??
          "Masa langganan habis — mode lihat saja. Perpanjang di menu Billing untuk melanjutkan transaksi.",
        statusLangganan: "READ_ONLY",
      },
      { status: 403 },
    );
  }
  return null;
}

/**
 * Guard seragam API POS: wajib login tenant toko + izin aksi
 * (simpan/ubah/hapus) pada kode menu + lolos enforcement langganan.
 */
export async function guardAksi(
  menuCode: string,
  aksi: "simpan" | "ubah" | "hapus",
): Promise<GuardHasil> {
  const session = await getSession();
  if (!session || session.role !== "TOKO" || !session.tokoId) {
    return {
      error: NextResponse.json(
        { ok: false, pesan: "Belum login atau bukan konteks toko." },
        { status: 401 },
      ),
    };
  }
  const tokoId = session.tokoId as number;
  const blokir = await guardLangganan(tokoId, menuCode);
  if (blokir) return { error: blokir };
  const boleh = await cekIzin(tokoId, session.grup, menuCode, aksi);
  if (!boleh) {
    return {
      error: NextResponse.json(
        { ok: false, pesan: `Tidak punya izin ${aksi} pada modul ini.` },
        { status: 403 },
      ),
    };
  }
  return { tokoId, grup: session.grup, sessionUserId: session.userId };
}

/** Guard ringan khusus membaca data (wajib login tenant). */
export async function guardBaca(): Promise<GuardHasil> {
  const session = await getSession();
  if (!session || session.role !== "TOKO" || !session.tokoId) {
    return {
      error: NextResponse.json(
        { ok: false, pesan: "Belum login." },
        { status: 401 },
      ),
    };
  }
  return { tokoId: session.tokoId as number, grup: session.grup };
}
