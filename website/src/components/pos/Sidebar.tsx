"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { MenuNode } from "@/lib/backend";

interface SidebarProps {
  items: MenuNode[];
  namaToko: string;
  namaLengkap: string;
}

/**
 * Sidebar semua dashboard — akordeon tanpa lib (pengganti MetisMenuJS,
 * backend-go.md §7): saat satu grup terbuka, grup lain otomatis kuncup.
 * Item menu & submenu berasal dari database (saas_menu).
 *
 * Drawer mobile ala Android navigation drawer (paritas sidebar platform):
 * SELALU mounted, geser hanya pakai transform → tidak ada mount/unmount saat
 * buka/tutup. Hamburger (fixed kiri) + overlay + tutup (Esc/klik overlay) +
 * auto-tutup saat ganti halaman. Desktop (lg+) tetap statis terbuka.
 */
export default function Sidebar({ items, namaToko, namaLengkap }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [terbuka, setTerbuka] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [buka, setBuka] = useState<string | null>(() => {
    // Grup berisi halaman aktif terbuka saat pertama
    return (
      items.find((i) => i.anak.some((c) => c.url !== null && pathname.startsWith(c.url)))
        ?.kode ?? null
    );
  });

  // Pantau breakpoint: desktop (lg ke atas) = sidebar statis terbuka.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const ikut = () => setIsDesktop(mq.matches);
    ikut();
    mq.addEventListener("change", ikut);
    return () => mq.removeEventListener("change", ikut);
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
    if (!(await confirmAksi("Keluar dari aplikasi?", undefined, "Ya, Keluar"))) return;
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  function linkClasses(aktif: boolean): string {
    return `flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-150 ${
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
        aria-label="Buka menu navigasi"
        aria-controls="pos-drawer-menu"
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

      {/* Panel: mobile = drawer slide (transform, selalu mounted);
          desktop = terbuka statis langsung (lg: translate-x-0 menang atas state) */}
      <aside
        id="pos-drawer-menu"
        aria-hidden={!terbuka && !isDesktop}
        inert={!terbuka && !isDesktop}
        className={`fixed inset-y-0 left-0 z-[98] flex w-72 transform-gpu flex-col border-r border-white/20 bg-white/70 shadow-2xl backdrop-blur-2xl transition-[transform] duration-300 ease-out lg:translate-x-0 dark:border-white/10 dark:bg-slate-950/80 ${
          terbuka ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Kepala drawer: brand + tombol tutup (mobile) */}
        <div className="flex items-center justify-between border-b border-black/5 px-6 py-5 dark:border-white/10">
          <Link href="/" className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-sm text-white">
              <i className="fa-solid fa-cart-shopping" aria-hidden="true" />
            </span>
            <span className="font-heading font-bold leading-tight">
              Outlixa
              <span className="block truncate text-xs font-normal text-slate-500 dark:text-slate-400">
                {namaToko}
              </span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setTerbuka(false)}
            aria-label="Tutup menu navigasi"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition hover:bg-black/5 lg:hidden dark:text-slate-400 dark:hover:bg-white/10"
          >
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <ul id="pos-side-menu" className="metismenu space-y-1">
            {items.map((item) => {
              if (item.anak.length > 0) {
                const anakAktif = item.anak.some(
                  (c) => c.url !== null && pathname.startsWith(c.url),
                );
                const terbukaItem = buka === item.kode;
                return (
                  <li key={item.kode} className={anakAktif ? "mm-active" : ""}>
                    <a
                      href="#"
                      className={`has-arrow flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-black/5 dark:text-slate-200 dark:hover:bg-white/10 ${
                        anakAktif ? "text-primary" : ""
                      }`}
                      aria-expanded={terbukaItem}
                      onClick={(e) => {
                        e.preventDefault();
                        // Akordeon satu buka: grup lain kuncup otomatis
                        setBuka(terbukaItem ? null : item.kode);
                      }}
                    >
                      <i className={`${item.ikon} w-5 text-center text-primary`} aria-hidden="true" />
                      {item.label}
                    </a>
                    <ul
                      className={`space-y-1 ${terbukaItem ? "mm-collapse mm-show" : "mm-collapse"}`}
                    >
                      {item.anak.map((c) => (
                        <li key={c.kode}>
                          <Link
                            href={c.url ?? "#"}
                            className={`!pl-11 ${linkClasses(pathname === c.url || (c.url !== null && pathname.startsWith(c.url)))}`}
                          >
                            <i className={`${c.ikon} w-4 text-center`} aria-hidden="true" />
                            {c.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </li>
                );
              }
              return (
                <li key={item.kode}>
                  <Link href={item.url ?? "#"} className={linkClasses(pathname.startsWith(item.url ?? "###"))}>
                    <i className={`${item.ikon} w-5 text-center`} aria-hidden="true" />
                    {item.label}
                  </Link>
                </li>
              );
            })}

            {/* Keluar */}
            <li>
              <button
                type="button"
                onClick={logout}
                className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-4 py-2.5 text-left text-sm font-medium text-slate-500 transition-colors hover:bg-red-50 hover:text-destructive dark:text-slate-400 dark:hover:bg-red-500/10 dark:hover:text-red-400"
              >
                <i className="fa-solid fa-right-from-bracket w-5 text-center" aria-hidden="true" />
                Keluar
              </button>
            </li>
          </ul>
        </nav>

        {/* Kaki drawer: identitas pengguna */}
        <div className="border-t border-black/5 px-6 py-4 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
          <p className="truncate">
            <i className="fa-solid fa-user mr-2 opacity-60" aria-hidden="true" />
            {namaLengkap}
          </p>
        </div>
      </aside>
    </>
  );
}
