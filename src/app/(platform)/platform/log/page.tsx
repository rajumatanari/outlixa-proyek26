import { redirect } from "next/navigation";
import { PlatformLogTable } from "@/components/platform/PlatformLogTable";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Log Aktivitas" };

export default async function PlatformLogPage() {
  const session = await getSession();
  if (session?.role !== "PLATFORM") redirect("/login?redirect=/platform/log");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">Log Aktivitas</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Jejak audit aksi penting platform (verifikasi, suspend, invoice, dll).
        </p>
      </div>

      {/* Diisi client component kecil agar bisa fetch */}
      <PlatformLogTable />
    </div>
  );
}
