import { PlatformLogTable } from "@/components/platform/PlatformLogTable";
import { sesiPlatform } from "@/lib/backend";

export const dynamic = "force-dynamic";
export const metadata = { title: "Log Aktivitas" };

export default async function PlatformLogPage() {
  await sesiPlatform("/platform/log");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">Log Aktivitas</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Riwayat semua kejadian penting di platform — pembayaran disetujui/ditolak, invoice, status
          toko, paket, rekening. Ditulis dalam kalimat biasa; arahkan kursor ke <em>Kejadian</em>{" "}
          untuk melihat kode aslinya.
        </p>
      </div>

      {/* Diisi client component kecil agar bisa fetch */}
      <PlatformLogTable />
    </div>
  );
}
