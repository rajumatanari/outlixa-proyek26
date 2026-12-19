import PengeluaranManager from "@/components/pos/pengeluaran/PengeluaranManager";
import { sesiPosMenu } from "@/lib/backend";

export const dynamic = "force-dynamic";
export const metadata = { title: "Biaya Operasional" };

export default async function PengeluaranPage() {
  const session = await sesiPosMenu("nav_pengeluaran");
  const izin = session.izin?.["nav_pengeluaran"];
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">Biaya Operasional</h1>
        <p className="mt-1 text-sm text-ink-soft dark:text-ink-faint">
          Catat pengeluaran usaha (sewa, listrik, gaji, transport, lainnya) agar laba bersih pada laporan laba
          rugi dapat dihitung.
        </p>
      </div>
      <PengeluaranManager
        bolehSimpan={izin?.simpan === true}
        bolehUbah={izin?.ubah === true}
        bolehHapus={izin?.hapus === true}
      />
    </div>
  );
}
