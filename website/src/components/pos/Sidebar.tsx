"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useDrawerGeser } from "@/hooks/useDrawerGeser";
import type { MenuNode } from "@/lib/backend";

interface SidebarProps {
  items: MenuNode[];
  namaToko: string;
  namaLengkap: string;
}

function inisial(nama: string): string {
  return nama
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? "")
    .join("");
}

/**
 * Sidebar dashboard POS STRONEX — akordeon tanpa lib. Item menu & submenu
 * berasal dari database (saas_menu), sehingga struktur & hak akses tetap.
 * Drawer mobile selalu mounted dan digeser dengan transform agar tidak
 * ada mount/unmount saat buka/tutup.
 */
export default function Sidebar({ items, namaToko, namaLengkap }: SidebarProps) {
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
  const [buka, setBuka] = useState<string | null>(() => {
    return items.find((i) => i.anak.some((c) => c.url !== null && pathname.startsWith(c.url)))?.kode ?? null;
  });
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const ikut = () => setIsDesktop(mq.matches);
    ikut();
    mq.addEventListener("change", ikut);
    return () => mq.removeEventListener("change", ikut);
  }, []);
  useEffect(() => {
    setTerbuka(false);
  }, [pathname]);
  useEffect(() => {
    const grupAktif = items.find((i) =>
      i.anak.some((c) => c.url !== null && pathname.startsWith(c.url))
    );
    if (grupAktif) setBuka(grupAktif.kode);
  }, [pathname, items]);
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
    const dasar =
      "flex items-center gap-3 px-3 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2";
    return aktif
      ? `${dasar} nav-terhubung font-semibold focus-visible:ring-pv-lime/60`
      : `${dasar} rounded-[12px] text-white/75 hover:bg-white/10 hover:text-white focus-visible:ring-white/50`;
  }
  return (
    <>
      <button
        type="button"
        onClick={() => setTerbuka(true)}
        aria-label="Buka menu navigasi"
        aria-controls="pos-drawer-menu"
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
        id="pos-drawer-menu"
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
          <Link
            href="/"
            className="inline-flex min-w-0 flex-col gap-1.5"
            aria-label="STRONEX — beranda"
          >
            <span className="inline-flex w-fit overflow-hidden rounded-lg bg-white p-1">
              <Image
                src="/assets/logo/stronex-horizontal.png"
                alt="STRONEX"
                width={600}
                height={200}
                className="-m-3 h-14 w-auto max-w-none object-contain"
              />
            </span>
            <span className="truncate text-[11px] font-medium tracking-wide text-white/65">
              {namaToko}
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setTerbuka(false)}
            aria-label="Tutup menu navigasi"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-white/75 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
          >
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        </div>
        <nav className="scrollbar-hide flex-1 overflow-y-auto px-3 py-4">
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/40">
            Menu
          </p>
          <ul id="pos-side-menu" className="metismenu space-y-1">
            {items.map((item) => {
              if (item.anak.length > 0) {
                const anakAktif = item.anak.some((c) => c.url !== null && pathname.startsWith(c.url));
                const terbukaItem = buka === item.kode;
                return (
                  <li key={item.kode} className={anakAktif ? "mm-active" : ""}>
                    <a
                      href="#"
                      className={`has-arrow flex cursor-pointer items-center gap-3 rounded-[12px] px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pv-lime/60 ${
                        anakAktif
                          ? "text-pv-lime"
                          : "text-white/75 hover:bg-white/10 hover:text-white"
                      }`}
                      aria-expanded={terbukaItem}
                      onClick={(e) => {
                        e.preventDefault();
                        setBuka(terbukaItem ? null : item.kode);
                      }}
                    >
                      <i
                        className={`${item.ikon} w-5 text-center ${
                          anakAktif ? "text-pv-lime" : "text-white/50"
                        }`}
                        aria-hidden="true"
                      />
                      {item.label}
                    </a>
                    <ul
                      className={`mt-1 space-y-1 border-l border-white/20 pl-3 ${
                        terbukaItem ? "mm-collapse mm-show" : "mm-collapse"
                      }`}
                    >
                      {item.anak.map((c) => (
                        <li key={c.kode}>
                          <Link
                            href={c.url ?? "#"}
                            className={linkClasses(
                              pathname === c.url || (c.url !== null && pathname.startsWith(c.url))
                            )}
                          >
                            <i className={`${c.ikon} w-4 text-center text-[0.8em]`} aria-hidden="true" />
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
                  <Link
                    href={item.url ?? "#"}
                    className={linkClasses(pathname.startsWith(item.url ?? "###"))}
                  >
                    <i className={`${item.ikon} w-5 text-center`} aria-hidden="true" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="border-t border-white/15 px-4 py-4">
          <div className="flex items-center gap-3 rounded-xl bg-white/10 px-3 py-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pv-lime text-xs font-semibold text-pv-ink">
              {inisial(namaLengkap) || "U"}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-white">{namaLengkap}</p>
              <p className="truncate text-[11px] text-white/65">{namaToko}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="mt-2 flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-white/75 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
          >
            <i className="fa-solid fa-right-from-bracket w-5 text-center" aria-hidden="true" />
            Keluar
          </button>
        </div>
      </aside>
    </>
  );
}
