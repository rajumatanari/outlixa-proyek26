import type { ReactNode } from "react";
import { apiGet, langgananHome, sesiPos, type MenuNode } from "@/lib/backend";
import Sidebar from "@/components/pos/Sidebar";
import ThemeToggle from "@/components/ui/ThemeToggle";

export default async function PosLayout({ children }: { children: ReactNode }) {
  const session = await sesiPos();
  const menuTree = (await apiGet<MenuNode[]>("/api/menu/sidebar")) ?? [];
  const langganan = session.langganan ?? langgananHome();
  const namaToko = session.toko?.namaToko ?? session.slug ?? "Toko";
  return (
    <div className="min-h-screen stronex-mesh">
      <Sidebar items={menuTree ?? []} namaToko={namaToko} namaLengkap={session.namaLengkap} />
      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur dark:border-line-dark dark:bg-surface-dark/95">
          <div className="flex min-h-16 items-center justify-between gap-3 py-2 pl-16 pr-4 sm:pr-6 lg:pl-6">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-faint dark:text-ink-soft">
                Workspace toko
              </p>
              <p className="flex flex-wrap items-center gap-2 truncate text-sm font-semibold text-ink dark:text-white">
                {namaToko}
                <span className="rounded-full border border-pv-ink/15 bg-pv-lime/25 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ink dark:border-pv-lime/25 dark:bg-pv-lime/10 dark:text-pv-lime">
                  {session.grup}
                </span>
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="hidden items-center gap-2 rounded-full border border-line px-3 py-1.5 text-xs font-medium text-ink-soft sm:inline-flex dark:border-line-dark dark:text-slate-300">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-pv-lime text-pv-ink">
                  <i className="fa-solid fa-user text-[11px]" aria-hidden="true" />
                </span>
                {session.namaLengkap}
              </span>
              <ThemeToggle />
            </div>
          </div>
        </header>
        {langganan.pesan && (
          <div
            className={`animate__animated animate__fadeInDown mx-4 mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border px-4 py-3 text-sm shadow-soft sm:mx-6 ${
              langganan.status === "OK"
                ? "border-accent/30 bg-accent-soft text-accent-dark dark:border-accent/25 dark:bg-accent/10 dark:text-pv-lime"
                : langganan.status === "READ_ONLY"
                  ? "border-warning/40 bg-amber-50 text-amber-900 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-300"
                  : "border-danger/40 bg-red-50 text-red-800 dark:border-red-400/30 dark:bg-red-500/10 dark:text-red-300"
            }`}
            role="status"
          >
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                langganan.status === "OK"
                  ? "bg-accent/15 text-accent"
                  : langganan.status === "READ_ONLY"
                    ? "bg-warning/15 text-warning"
                    : "bg-danger/15 text-danger"
              }`}
            >
              <i
                className={`fa-solid ${
                  langganan.status === "OK"
                    ? "fa-circle-check"
                    : langganan.status === "READ_ONLY"
                      ? "fa-triangle-exclamation"
                      : "fa-lock"
                }`}
                aria-hidden="true"
              />
            </span>
            <span className="flex-1">{langganan.pesan}</span>
            <a
              href="/pos/billing"
              className="rounded-lg bg-surface px-3 py-1.5 text-xs font-semibold text-ink shadow-soft transition hover:text-primary dark:bg-white/10 dark:text-slate-200 dark:hover:bg-surface-muted/20"
            >
              Ke Billing
              <i className="fa-solid fa-arrow-right ml-1.5" aria-hidden="true" />
            </a>
          </div>
        )}
        <main className="px-4 pb-14 pt-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
