import BillingTokoClient from "./BillingTokoClient";
import { sesiPos } from "@/lib/backend";

export const dynamic = "force-dynamic";
export const metadata = { title: "Billing & Langganan" };

export default async function BillingPage() {
  await sesiPos();
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">Billing &amp; Langganan</h1>
        <p className="mt-1 text-sm text-ink-soft dark:text-ink-faint">
          Kelola paket dan pembayaran langganan tokomu.
        </p>
      </div>
      <BillingTokoClient />
    </div>
  );
}
