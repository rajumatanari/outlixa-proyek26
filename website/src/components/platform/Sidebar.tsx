"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import MetisMenu from "metismenujs";

interface MenuAnak {
  kode: string;
  label: string;
  ikon: string;
  url: string;
}

interface MenuGrup {
  kode: string;
  label: string;
  ikon: string;
  anak: MenuAnak[];
}

interface SidebarProps {
  namaLengkap: string;
}

/** Menu sidebar platform — kraju grup + anak (lihat /platform/*). */
const GRUP: MenuGrup[] = [
  {
    kode: "kelola-saas",
    label: "Manajemen Toko",
    ikon: "fa-solid fa-store",
    anak: [
      { kode: "toko", label: "Daftar Toko", ikon: "fa-solid fa-store", url: "/platform/toko" },
      { kode: "paket", label: "Paket Langganan", ikon: "fa-solid fa-box-open", url: "/platform/paket" },
    ],
  },
  {
    kode: "pembayaran",
    label: "Pembayaran",
    ikon: "fa-solid fa-money-check-dollar",
    anak: [
      { kode: "invoice", label: "Invoice & Verifikasi", ikon: "fa-solid fa-file-invoice-dollar", url: "/platform/invoice" },
      { kode: "rekening", label: "Rekening", ikon: "fa-solid fa-building-columns", url: "/platform/rekening" },
    ],
  },
  {
    kode: "sistem",
    label: "Riwayat & Log",
    ikon: "fa-solid fa-clock-rotate-left",
    anak: [
      { kode: "log", label: "Log Aktivitas", ikon: "fa-solid fa-clipboard-list", url: "/platform/log" },
    ],
  },
];

/**
 * Sidebar panel superadmin (platform) — MetisMenuJS (metismenujs@1.4.0):
 * akordeon beneran dari lib (satu grup terbuka → grup lain kuncup, toggle:true).
 * Drawer slide ala Android navigation drawer: selalu mounted, geser pakai
 * transform (bukan mount/unmount) supaya MetisMenu aman terhadap React
 * strict-mode & re-render (lib menyuntik class/aria ke DOM sendiri).
 * Semua ikon FontAwesome.
 */
export default function Sidebar({ namaLengkap }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [terbuka, setTerbuka] = useState(false);
  // Desktop (lg ke atas): sidebar statis terbuka, drawer/hamburger mobile-only.
  const [isDesktop, setIsDesktop] = useState(false);
  const listRef = useRef<HTMLUListElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const ikut = () => setIsDesktop(mq.matches);
    ikut();
    mq.addEventListener("change", ikut);
    return () => mq.removeEventListener("change", ikut);
  }, []);

  // MetisMenu di-dot di ul metismenu; dispose saat unmount/strict-mode double-mount.
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const mm = new MetisMenu(el, { toggle: true });
    return () => mm.dispose();
  }, []);

  // Tiap ganti halaman: drawer kembali tertutup.
  useEffect(() => {
    setTerbuka(false);
  }, [pathname]);

  // Esc menutup drawer.
  useEffect(() => {
    if (!terbuka) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setTerbuka(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [terbuka]);

  async function logout() {
    const { confirmAksi } = await import("@/components/ui/swal");
    if (!(await confirmAksi("Keluar dari panel superadmin?", undefined, "Ya, Keluar"))) return;
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/masuk-pengelola");
    router.refresh();
  }

  function linkAnak(c: MenuAnak): string {
    const aktif = pathname === c.url || pathname.startsWith(`${c.url}/`);
    return `flex cursor-pointer items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-150 ${
      aktif
        ? "bg-primary text-white shadow-lg shadow-primary/30"
        : "text-slate-600 hover:bg-black/5 dark:text-slate-300 dark:hover:bg-white/10"
    }`;
  }

  return (
    <>
      {/* Tombol hamburger — mobile saja (desktop: sidebar sudah terbuka statis) */}
      <button
        type="button"
        onClick={() => setTerbuka(true)}
        aria-label="Buka menu sidebar"
        aria-controls="platform-drawer-menu"
        className="fixed left-4 top-4 z-[96] flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-white/20 bg-white/70 backdrop-blur-xl hover:bg-white/90 lg:hidden dark:border-white/10 dark:bg-slate-900/70 dark:hover:bg-slate-900"
      >
        <i className="fa-solid fa-bars" aria-hidden="true" />
      </button>

      {/* Overlay gelap (fade) — mobile saja */}
      <div
        aria-hidden="true"
        onClick={() => setTerbuka(false)}
        className={`fixed inset-0 z-[97] bg-black/50 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          terbuka ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* Panel: mobile = drawer slide ala Android (transform, selalu mounted);
          desktop = terbuka statis langsung (lg: translate-x-0 menang atas state) */}
      <aside
        id="platform-drawer-menu"
        aria-hidden={!terbuka && !isDesktop}
        inert={!terbuka && !isDesktop}
        className={`fixed inset-y-0 left-0 z-[98] flex w-72 transform-gpu flex-col border-r border-white/20 bg-white/70 shadow-2xl backdrop-blur-2xl transition-[transform] duration-300 ease-out lg:translate-x-0 dark:border-white/10 dark:bg-slate-950/80 ${
          terbuka ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Kepala drawer: brand + tombol tutup */}
        <div className="flex items-center justify-between border-b border-black/5 px-4 py-4 dark:border-white/10">
          <Link
            href="/platform/dashboard"
            className="flex min-w-0 items-center gap-2.5"
            onClick={() => setTerbuka(false)}
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-sm text-white dark:bg-white dark:text-slate-900">
              <i className="fa-solid fa-shield-halved" aria-hidden="true" />
            </span>
            <span className="truncate font-heading font-bold leading-tight">
              Outlixa Platform
              <span className="block text-xs font-normal text-slate-500 dark:text-slate-400">
                Panel Superadmin
              </span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setTerbuka(false)}
            aria-label="Tutup menu sidebar"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition hover:bg-black/5 lg:hidden dark:text-slate-400 dark:hover:bg-white/10"
          >
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        </div>

        {/* Menu akordeon MetisMenu */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <ul ref={listRef} id="platform-side-menu" className="metismenu space-y-1">
            {/* Dashboard standalone */}
            <li>
              <Link
                href="/platform/dashboard"
                className={`flex cursor-pointer items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-150 ${
                  pathname.startsWith("/platform/dashboard")
                    ? "bg-primary text-white shadow-lg shadow-primary/30"
                    : "text-slate-600 hover:bg-black/5 dark:text-slate-300 dark:hover:bg-white/10"
                }`}
              >
                <i className="fa-solid fa-gauge-high w-5 text-center" aria-hidden="true" />
                Dashboard
              </Link>
            </li>

            {GRUP.map((g) => {
              const anakAktif = g.anak.some(
                (c) => pathname === c.url || pathname.startsWith(`${c.url}/`),
              );
              return (
                <li key={g.kode} className={anakAktif ? "mm-active" : ""}>
                  {/* has-arrow: panah FA dari globals.css; aria-expanded dikelola
                      MetisMenu di DOM — JANGAN kasih prop aria-expanded di React */}
                  <a
                    href="#"
                    className={`has-arrow flex cursor-pointer items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/10 ${
                      anakAktif
                        ? "text-primary dark:text-primary"
                        : "text-slate-700 dark:text-slate-200"
                    }`}
                  >
                    <i className={`${g.ikon} w-5 text-center text-primary`} aria-hidden="true" />
                    {g.label}
                  </a>
                  {/* Class di sini STATIS: state buka/tutup murni milik MetisMenu
                      di DOM (baca komentar di atas mm-active) */}
                  <ul className="mm-collapse space-y-1">
                    {g.anak.map((c) => (
                      <li key={c.kode} className="flex items-center">
                        <Link
                          href={c.url}
                          className={`!pl-11 ${linkAnak(c)}`}
                          onClick={() => setTerbuka(false)}
                        >
                          <i className={`${c.ikon} w-4 text-center`} aria-hidden="true" />
                          {c.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Kaki drawer: identitas + keluar */}
        <div className="border-t border-black/5 px-4 py-4 dark:border-white/10">
          <p className="truncate text-sm font-medium text-slate-700 dark:text-slate-200">
            <i className="fa-solid fa-user-shield mr-2 text-primary" aria-hidden="true" />
            {namaLengkap}
          </p>
          <button
            type="button"
            onClick={logout}
            className="mt-3 flex w-full cursor-pointer items-center gap-3 rounded-xl px-4 py-2.5 text-left text-sm font-medium text-slate-500 transition-colors hover:bg-red-50 hover:text-destructive dark:text-slate-400 dark:hover:bg-red-500/10 dark:hover:text-red-400"
          >
            <i className="fa-solid fa-right-from-bracket w-5 text-center" aria-hidden="true" />
            Keluar
          </button>
        </div>
      </aside>
    </>
  );
}
