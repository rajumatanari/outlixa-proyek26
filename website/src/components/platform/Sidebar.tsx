"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import MetisMenu from "metismenujs";
import StronexLogo from "@/components/brand/StronexLogo";
import { useDrawerGeser } from "@/hooks/useDrawerGeser";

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
      {
        kode: "invoice",
        label: "Invoice & Verifikasi",
        ikon: "fa-solid fa-file-invoice-dollar",
        url: "/platform/invoice",
      },
      {
        kode: "rekening",
        label: "Rekening",
        ikon: "fa-solid fa-building-columns",
        url: "/platform/rekening",
      },
    ],
  },
  {
    kode: "sistem",
    label: "Sistem & Log",
    ikon: "fa-solid fa-clock-rotate-left",
    anak: [
      {
        kode: "pengguna",
        label: "Pengguna Pengelola",
        ikon: "fa-solid fa-user-shield",
        url: "/platform/pengguna",
      },
      { kode: "log", label: "Log Aktivitas", ikon: "fa-solid fa-clipboard-list", url: "/platform/log" },
    ],
  },
];

function inisial(nama: string): string {
  return nama
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? "")
    .join("");
}

/**
 * Sidebar panel pengelola platform — MetisMenuJS untuk akordeon.
 * Drawer mobile selalu mounted dan digeser dengan transform.
 */
export default function Sidebar({ namaLengkap }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [terbuka, setTerbuka] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const drawer = useDrawerGeser({
    aktif: !isDesktop,
    terbuka,
    onBuka: () => setTerbuka(true),
    onTutup: () => setTerbuka(false),
  });
  const listRef = useRef<HTMLUListElement | null>(null);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const ikut = () => setIsDesktop(mq.matches);
    ikut();
    mq.addEventListener("change", ikut);
    return () => mq.removeEventListener("change", ikut);
  }, []);
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const mm = new MetisMenu(el, { toggle: true });
    return () => mm.dispose();
  }, []);
  useEffect(() => {
    setTerbuka(false);
  }, [pathname]);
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
    if (!(await confirmAksi("Keluar dari panel pengelola?", undefined, "Ya, Keluar"))) return;
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/masuk-pengelola");
    router.refresh();
  }
  function linkAnak(c: MenuAnak): string {
    const aktif = pathname === c.url || pathname.startsWith(`${c.url}/`);
    const dasar =
      "flex cursor-pointer items-center gap-3 px-3.5 py-2.5 text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2";
    return aktif
      ? `${dasar} nav-terhubung font-semibold focus-visible:ring-pv-lime/60`
      : `${dasar} rounded-xl text-white/75 hover:bg-white/10 hover:text-white focus-visible:ring-white/50`;
  }
  return (
    <>
      <button
        type="button"
        onClick={() => setTerbuka(true)}
        aria-label="Buka menu sidebar"
        aria-controls="platform-drawer-menu"
        className="fixed left-4 top-3.5 z-[96] flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-line bg-surface text-ink shadow-soft transition hover:border-pv-ink/40 hover:bg-pv-lime/40 hover:text-ink lg:hidden dark:border-line-dark dark:bg-surface-dark dark:text-slate-200 dark:hover:bg-pv-lime/10 dark:hover:text-pv-lime"
      >
        <i className="fa-solid fa-bars" aria-hidden="true" />
      </button>
      <div
        aria-hidden="true"
        onPointerDown={drawer.mulaiBuka}
        className={`fixed inset-y-0 left-0 z-[95] w-5 touch-pan-y lg:hidden ${
          terbuka ? "pointer-events-none" : ""
        }`}
      />
      <div
        aria-hidden="true"
        onPointerDown={drawer.mulaiTutup}
        onClickCapture={drawer.blokirKlik}
        onClick={() => setTerbuka(false)}
        style={drawer.overlayStyle}
        className={`fixed inset-0 z-[97] touch-pan-y bg-[#0b1020]/50 backdrop-blur-sm lg:hidden ${
          drawer.dragging ? "transition-none" : "transition-opacity duration-300"
        } ${terbuka || drawer.dragging ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <aside
        id="platform-drawer-menu"
        ref={drawer.drawerRef}
        aria-hidden={!terbuka && !isDesktop}
        inert={!terbuka && !isDesktop}
        onPointerDown={drawer.mulaiTutup}
        onClickCapture={drawer.blokirKlik}
        style={drawer.drawerStyle}
        className={`fixed inset-y-0 left-0 z-[98] flex w-72 touch-pan-y transform-gpu flex-col bg-[#191a23] text-white shadow-xl lg:translate-x-0 lg:shadow-none dark:bg-[#0c0d11] ${
          drawer.dragging ? "transition-none" : "transition-[transform] duration-300 ease-out"
        } ${terbuka ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/15 px-5 py-5">
          <StronexLogo
            href="/platform/dashboard"
            subtitle="Panel Pengelola"
            size="sm"
            className="[&_span]:!text-white [&_span:last-child]:!text-white/65"
          />
          <button
            type="button"
            onClick={() => setTerbuka(false)}
            aria-label="Tutup menu sidebar"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl text-white/75 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
          >
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        </div>
        <div className="px-5 pt-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-pv-lime/30 bg-pv-lime/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-pv-lime">
            <i className="fa-solid fa-shield-halved" aria-hidden="true" />
            Superadmin
          </span>
        </div>
        <nav className="scrollbar-hide flex-1 overflow-y-auto px-3 py-3">
          <ul ref={listRef} id="platform-side-menu" className="metismenu space-y-1">
            <li>
              <Link
                href="/platform/dashboard"
                className={`flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 ${
                  pathname.startsWith("/platform/dashboard")
                    ? "nav-terhubung font-semibold focus-visible:ring-pv-lime/60"
                    : "rounded-xl text-white/75 hover:bg-white/10 hover:text-white focus-visible:ring-white/50"
                }`}
              >
                <i className="fa-solid fa-gauge-high w-5 text-center" aria-hidden="true" />
                Dashboard
              </Link>
            </li>
            {GRUP.map((g) => {
              const anakAktif = g.anak.some((c) => pathname === c.url || pathname.startsWith(`${c.url}/`));
              return (
                <li key={g.kode} className={anakAktif ? "mm-active" : ""}>
                  <a
                    href="#"
                    className={`has-arrow flex cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pv-lime/40 ${
                      anakAktif
                        ? "text-pv-lime"
                        : "text-white/75 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <i
                      className={`${g.ikon} w-5 text-center ${anakAktif ? "text-pv-lime" : "text-white/50"}`}
                      aria-hidden="true"
                    />
                    {g.label}
                  </a>
                  <ul
                    className={`mm-collapse mt-1 space-y-1 border-l border-white/20 pl-3 ${
                      anakAktif ? "mm-show" : ""
                    }`}
                  >
                    {g.anak.map((c) => (
                      <li key={c.kode}>
                        <Link href={c.url} className={linkAnak(c)} onClick={() => setTerbuka(false)}>
                          <i className={`${c.ikon} w-4 text-center text-[0.8em]`} aria-hidden="true" />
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
        <div className="border-t border-white/15 px-4 py-4">
          <div className="flex items-center gap-3 rounded-xl bg-white/10 px-3 py-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pv-lime text-xs font-bold text-pv-ink">
              {inisial(namaLengkap) || "A"}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{namaLengkap}</p>
              <p className="truncate text-[11px] text-white/65">Pengelola platform</p>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="mt-2 flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-white/75 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
          >
            <i className="fa-solid fa-right-from-bracket w-5 text-center" aria-hidden="true" />
            Keluar
          </button>
        </div>
      </aside>
    </>
  );
}
