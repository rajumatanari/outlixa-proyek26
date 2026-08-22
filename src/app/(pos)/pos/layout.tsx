import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { saasToko } from "@/drizzle/schema";
import { getSession } from "@/lib/auth";
import { cekLangganan } from "@/lib/tenant";
import { getMenuSidebar } from "@/lib/menu";
import Sidebar from "@/components/pos/Sidebar";
import ThemeToggle from "@/components/ui/ThemeToggle";

export default async function PosLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session || session.role !== "TOKO" || !session.tokoId) {
    redirect("/login?redirect=/pos/dashboard");
  }

  const tokoId = session.tokoId;
  const toko = (await db.select().from(saasToko).where(eq(saasToko.id, tokoId)))[0];
  const langganan = await cekLangganan(tokoId);
  const menuTree = await getMenuSidebar(tokoId, session.grup);

  return (
    <div className="min-h-screen bg-mesh-gradient bg-slate-100 dark:bg-slate-950">
      <Sidebar
        items={menuTree}
        namaToko={toko?.namaToko ?? session.slug ?? "Toko"}
        namaLengkap={session.namaLengkap}
      />

      <div className="lg:pl-72">
        {/* Banner status langganan */}
        {langganan.pesan && (
          <div
            className={`animate__animated animate__fadeInDown mx-4 mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border px-4 py-3 text-sm backdrop-blur-xl sm:mx-6 ${
              langganan.status === "OK"
                ? "border-accent/30 bg-accent/10 text-emerald-800 dark:text-emerald-300"
                : langganan.status === "READ_ONLY"
                  ? "border-amber-400/40 bg-amber-100/60 text-amber-900 dark:bg-amber-500/10 dark:text-amber-300"
                  : "border-red-400/40 bg-red-100/60 text-red-900 dark:bg-red-500/10 dark:text-red-300"
            }`}
            role="status"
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
            <span className="flex-1">{langganan.pesan}</span>
            <a
              href="/pos/billing"
              className="rounded-lg bg-white/70 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-white dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/20"
            >
              Ke Billing
              <i className="fa-solid fa-arrow-right ml-1.5" aria-hidden="true" />
            </a>
          </div>
        )}

        <header className="sticky top-0 z-30 flex items-center justify-end gap-2 px-4 py-3.5 sm:px-6">
          <span className="mr-auto pl-14 text-sm font-medium text-slate-500 lg:pl-0 dark:text-slate-400">
            {session.namaLengkap} ·{" "}
            <span className="font-semibold text-primary">{session.grup}</span>
          </span>
          <ThemeToggle />
        </header>

        <main className="px-4 pb-12 sm:px-6">{children}</main>
      </div>
    </div>
  );
}
