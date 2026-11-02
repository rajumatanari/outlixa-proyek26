import InvoiceManager from "@/components/platform/InvoiceManager";
import { sesiPlatform } from "@/lib/backend";

export const dynamic = "force-dynamic";
export const metadata = { title: "Invoice & Verifikasi" };

export default async function PlatformInvoicePage() {
  await sesiPlatform("/platform/invoice");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">Invoice &amp; Verifikasi</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Daftar invoice langganan — verifikasi bukti transfer untuk memperpanjang masa aktif toko.
        </p>
      </div>
      <InvoiceManager />
    </div>
  );
}
