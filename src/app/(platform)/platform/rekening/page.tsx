import { redirect } from "next/navigation";
import RekeningManager from "@/components/platform/RekeningManager";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Rekening Pembayaran" };

export default async function PlatformPage() {
  const session = await getSession();
  if (session?.role !== "PLATFORM") redirect("/login?redirect=/platform/rekening");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">Rekening Pembayaran</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Rekening tujuan transfer yang tampil di halaman billing toko.</p>
      </div>
      <RekeningManager />
    </div>
  );
}
