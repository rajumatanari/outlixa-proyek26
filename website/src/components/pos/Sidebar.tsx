"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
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
 */
export default function Sidebar({ items, namaToko, namaLengkap }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [buka, setBuka] = useState<string | null>(() => {
    // Grup berisi halaman aktif terbuka saat pertama
    return (
      items.find((i) => i.anak.some((c) => c.url !== null && pathname.startsWith(c.url)))
        ?.kode ?? null
    );
  });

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

  const nav = (
    <nav className="flex-1 overflow-y-auto px-3 py-4">
      <ul id="pos-side-menu" className="metismenu space-y-1">
        {items.map((item) => {
          if (item.anak.length > 0) {
            const anakAktif = item.anak.some(
              (c) => c.url !== null && pathname.startsWith(c.url),
            );
            const terbuka = buka === item.kode;
            return (
              <li key={item.kode} className={anakAktif ? "mm-active" : ""}>
                <a
                  href="#"
                  className={`has-arrow flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-black/5 dark:text-slate-200 dark:hover:bg-white/10 ${
                    anakAktif ? "text-primary" : ""
                  }`}
                  aria-expanded={terbuka}
                  onClick={(e) => {
                    e.preventDefault();
                    // Akordeon satu buka: grup lain kuncup otomatis
                    setBuka(terbuka ? null : item.kode);
                  }}
                >
                  <i className={`${item.ikon} w-5 text-center text-primary`} aria-hidden="true" />
                  {item.label}
                </a>
                <ul
                  className={`space-y-1 ${terbuka ? "mm-collapse mm-show" : "mm-collapse"}`}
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
  );

  return (
    <>
      {/* Tombol hamburger mobile */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Buka menu navigasi"
        className="fixed left-4 top-4 z-[90] flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-white/20 bg-white/70 backdrop-blur-xl lg:hidden dark:border-white/10 dark:bg-slate-900/70"
      >
        <i className="fa-solid fa-bars" aria-hidden="true" />
      </button>

      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col border-r border-white/20 bg-white/60 backdrop-blur-2xl lg:flex dark:border-white/10 dark:bg-slate-950/70">
        <div className="border-b border-black/5 px-6 py-5 dark:border-white/10">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-sm text-white">
              <i className="fa-solid fa-cart-shopping" aria-hidden="true" />
            </span>
            <span className="font-heading font-bold leading-tight">
              Outlixa
              <span className="block truncate text-xs font-normal text-slate-500 dark:text-slate-400">
                {namaToko}
              </span>
            </span>
          </Link>
        </div>
        {nav}
        <div className="border-t border-black/5 px-6 py-4 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
          <p className="truncate">
            <i className="fa-solid fa-user mr-2 opacity-60" aria-hidden="true" />
            {namaLengkap}
          </p>
        </div>
      </aside>

      {/* Drawer mobile */}
      {mobileOpen && (
        <div
          className="animate__animated animate__fadeIn fixed inset-0 z-[95] bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
          role="presentation"
        >
          <div
            className="animate__animated animate__fadeInLeft animate__faster flex h-full w-72 flex-col bg-white/95 dark:bg-slate-950/95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-black/5 px-5 py-4 dark:border-white/10">
              <span className="font-heading font-bold">{namaToko}</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Tutup menu"
                className="cursor-pointer rounded-lg p-2 hover:bg-black/5 dark:hover:bg-white/10"
              >
                <i className="fa-solid fa-xmark" aria-hidden="true" />
              </button>
            </div>
            {nav}
          </div>
        </div>
      )}
    </>
  );
}
