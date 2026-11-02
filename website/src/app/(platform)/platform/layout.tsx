import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import Link from "next/link";
import { sesiPlatform } from "@/lib/backend";
import ThemeToggle from "@/components/ui/ThemeToggle";
import PlatformSidebar from "@/components/platform/Sidebar";

export default async function PlatformLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await sesiPlatform();

  return (
    <div className="min-h-screen bg-mesh-gradient bg-slate-100 dark:bg-slate-950">
      <PlatformSidebar namaLengkap={session.namaLengkap} />
      <div className="lg:pl-72">
        <header className="sticky top-0 z-50 border-b border-white/20 bg-white/60 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/70">
          {/* pl-16: rongga hamburger mobile; lg:pl-6 normal (sidebar statis sudah geser konten) */}
          <div className="mx-auto flex max-w-7xl items-center justify-between py-3 pl-16 pr-4 sm:pr-6 lg:pl-6">
            <Link href="/platform/dashboard" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-sm text-white dark:bg-white dark:text-slate-900">
                <i className="fa-solid fa-shield-halved" aria-hidden="true" />
              </span>
              <span className="font-heading font-bold leading-tight">
                Outlixa Platform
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
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">{children}</main>
      </div>
    </div>
  );
}
