import BillingTokoClient from "./BillingTokoClient";
import { requireTenant } from "@/lib/tenant";

export const dynamic = "force-dynamic";
export const metadata = { title: "Billing & Langganan" };

export default async function BillingPage() {
  await requireTenant();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">Billing &amp; Langganan</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Kelola paket dan pembayaran langganan tokomu.
        </p>
      </div>
      <BillingTokoClient />
    </div>
  );
}
