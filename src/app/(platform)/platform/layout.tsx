import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import ThemeToggle from "@/components/ui/ThemeToggle";

export default async function PlatformLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getSession();
  if (!session || session.role !== "PLATFORM") {
    redirect("/login?redirect=/platform/dashboard");
  }

  return (
    <div className="min-h-screen bg-mesh-gradient bg-slate-100 dark:bg-slate-950">
      <header className="sticky top-0 z-50 border-b border-white/20 bg-white/60 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/70">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/platform/dashboard" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-sm text-white dark:bg-white dark:text-slate-900">
              <i className="fa-solid fa-shield-halved" aria-hidden="true" />
            </span>
            <span className="font-heading font-bold leading-tight">
              MediaSoft Platform
              <span className="block text-xs font-normal text-slate-500 dark:text-slate-400">
                Panel Superadmin
              </span>
            </span>
          </Link>
          <div className="flex items-center gap-2.5">
            <span className="hidden text-sm text-slate-500 sm:inline dark:text-slate-400">
              {session.namaLengkap}
            </span>
            <ThemeToggle />
          </div>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-2 text-sm font-medium sm:px-6">
          {[
            { href: "/platform/dashboard", label: "Dashboard", icon: "fa-gauge-high" },
            { href: "/platform/toko", label: "Toko", icon: "fa-store" },
            { href: "/platform/paket", label: "Paket", icon: "fa-box-open" },
            { href: "/platform/invoice", label: "Invoice & Verifikasi", icon: "fa-file-invoice-dollar" },
            { href: "/platform/rekening", label: "Rekening", icon: "fa-building-columns" },
            { href: "/platform/log", label: "Log", icon: "fa-clipboard-list" },
          ].map((m) => (
            <Link
              key={m.href}
              href={m.href}
              className="flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 transition hover:bg-black/5 dark:hover:bg-white/10"
            >
              <i className={`fa-solid ${m.icon} text-primary`} aria-hidden="true" />
              {m.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">{children}</main>
    </div>
  );
}
