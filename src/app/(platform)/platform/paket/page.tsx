import { redirect } from "next/navigation";
import PaketManager from "@/components/platform/PaketManager";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Paket Langganan" };

export default async function PlatformPage() {
  const session = await getSession();
  if (session?.role !== "PLATFORM") redirect("/login?redirect=/platform/paket");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">Paket Langganan</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Atur harga, batas, fitur, dan status aktif tiap paket.</p>
      </div>
      <PaketManager />
    </div>
  );
}
