import type { ReactNode } from "react";
import { sesiPlatform } from "@/lib/backend";
import ThemeToggle from "@/components/ui/ThemeToggle";
import PlatformSidebar from "@/components/platform/Sidebar";

export default async function PlatformLayout({ children }: { children: ReactNode }) {
  const session = await sesiPlatform();
  return (
    <div className="min-h-screen stronex-mesh">
      <PlatformSidebar namaLengkap={session.namaLengkap} />
      <div className="lg:pl-72">
        <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur dark:border-line-dark dark:bg-surface-dark/95">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 py-3 pl-16 pr-4 sm:pr-6 lg:pl-6">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-faint dark:text-ink-soft">
                Panel Pengelola
              </p>
              <p className="truncate text-sm font-semibold text-ink dark:text-slate-100">Kendali Platform</p>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="hidden items-center gap-2 rounded-full border border-line px-3 py-1.5 text-xs font-medium text-ink-soft sm:inline-flex dark:border-line-dark dark:text-slate-300">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-pv-lime text-pv-ink">
                  <i className="fa-solid fa-shield-halved text-[10px]" aria-hidden="true" />
                </span>
                {session.namaLengkap}
              </span>
              <ThemeToggle />
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
