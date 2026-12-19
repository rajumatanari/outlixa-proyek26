import Link from "next/link";
import { apiGet, sesiPlatform } from "@/lib/backend";
import TokoStatusActions from "@/components/platform/TokoStatusActions";
import TokoProfilEditor from "@/components/platform/TokoProfilEditor";
import TokoInvoiceTable from "@/components/platform/TokoInvoiceTable";
import TokoPenggunaManager, { type TokoPenggunaRow } from "@/components/platform/TokoPenggunaManager";
import { PlatformLogTable } from "@/components/platform/PlatformLogTable";

export const dynamic = "force-dynamic";
export const metadata = { title: "Detail Toko" };

interface DetailData {
  toko: {
    id: number;
    slug: string;
    namaToko: string;
    emailOwner: string;
    telepon: string | null;
    alamat: string | null;
    status: string;
    trialSampai: string | null;
    dibuatPada: string | null;
  };
  jumlahUser: number;
  langganan: {
    id: number;
    namaPaket: string | null;
    hargaBulanan: string | null;
    status: string;
    tglMulai: string;
    tglBerakhir: string;
  } | null;
  statistik: { barang: number; invoiceMenunggu: number; logToko: number };
  pengguna: TokoPenggunaRow[];
  grups: Array<{ id: number; namaGrup: string }>;
}

const LABEL_STATUS: Record<string, string> = {
  AKTIF: "Aktif",
  TRIAL: "Uji Coba",
  SUSPENDED: "Ditangguhkan (Suspend)",
};

const BADGE_STATUS: Record<string, string> = {
  AKTIF: "bg-pv-lime/60 text-ink dark:bg-pv-lime/15 dark:text-pv-lime",
  TRIAL: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  SUSPENDED: "bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300",
};

const LABEL_LANGGANAN: Record<string, string> = {
  AKTIF: "Aktif",
  TRIAL: "Uji Coba",
  JATUH_TEMPO: "Jatuh Tempo",
  EXPIRED: "Kedaluwarsa",
};

function formatTanggal(iso: string | null | undefined): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

function formatRupiah(nilai: string | number | null | undefined): string {
  if (nilai === null || nilai === undefined) return "-";
  const n = typeof nilai === "number" ? nilai : parseFloat(nilai);
  if (Number.isNaN(n)) return "-";
  return "Rp " + new Intl.NumberFormat("id-ID").format(n);
}

export default async function TokoDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: sid } = await params;
  await sesiPlatform(`/platform/toko/${sid}`);
  const id = Number(sid);
  const api = await apiGet<DetailData>(`/api/platform/toko/detail?id=${encodeURIComponent(sid)}`);
  if (!api) {
    return (
      <div className="space-y-5">
        <p className="rounded-2xl border border-amber-300/40 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
          Toko tidak ditemukan atau datanya gagal diambil.
        </p>
        <Link href="/platform/toko" className="text-sm font-semibold text-primary hover:underline">
          ← Kembali ke Daftar Toko
        </Link>
      </div>
    );
  }
  const { toko, jumlahUser, langganan, statistik, pengguna, grups } = api;
  const kartu =
    "rounded-3xl border border-line bg-surface p-5 shadow-soft transition hover:border-pv-ink/30 dark:border-line-dark dark:bg-surface-dark dark:hover:border-pv-lime/30";
  const label = "text-xs font-semibold uppercase tracking-wide text-ink-faint";
  const nilai = "mt-1 text-sm font-medium";
  return (
    <div className="space-y-5">
      {/* Kepala: kembali + identitas + status + aksi */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <Link href="/platform/toko" className="text-xs font-semibold text-primary hover:underline">
            ← Daftar Toko
          </Link>
          <h1 className="mt-1 flex flex-wrap items-center gap-3 font-heading text-2xl font-bold">
            {toko.namaToko}
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${BADGE_STATUS[toko.status] ?? ""}`}
            >
              {LABEL_STATUS[toko.status] ?? toko.status}
            </span>
          </h1>
          <p className="mt-1 text-sm text-ink-soft dark:text-ink-faint">
            slug <span className="font-data">{toko.slug}</span> ·{" "}
            <span className="font-data">{toko.emailOwner}</span>
          </p>
        </div>
        <TokoStatusActions id={toko.id} status={toko.status} />
      </div>
      {/* Pantauan cepat */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className={kartu}>
          <p className={label}>Pengguna</p>
          <p className="mt-1 font-heading text-2xl font-bold">{jumlahUser}</p>
        </div>
        <div className={kartu}>
          <p className={label}>Barang</p>
          <p className="mt-1 font-heading text-2xl font-bold">{statistik.barang}</p>
        </div>
        <div className={kartu}>
          <p className={label}>Invoice Menunggu Verifikasi</p>
          <p className="mt-1 font-heading text-2xl font-bold">{statistik.invoiceMenunggu}</p>
        </div>
        <div className={kartu}>
          <p className={label}>Aktivitas Tercatat</p>
          <p className="mt-1 font-heading text-2xl font-bold">{statistik.logToko}</p>
        </div>
      </div>
      {/* Info + langganan */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className={kartu}>
          <h2 className="font-heading text-base font-bold">Informasi Toko</h2>
          <TokoProfilEditor
            toko={{
              id: toko.id,
              namaToko: toko.namaToko,
              emailOwner: toko.emailOwner,
              telepon: toko.telepon,
              alamat: toko.alamat,
            }}
          />
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <p className={label}>Terdaftar Sejak</p>
              <p className={nilai}>{formatTanggal(toko.dibuatPada)}</p>
            </div>
            <div>
              <p className={label}>Uji Coba Berakhir</p>
              <p className={nilai}>{formatTanggal(toko.trialSampai)}</p>
            </div>
          </div>
        </div>
        <div className={kartu}>
          <h2 className="font-heading text-base font-bold">Langganan</h2>
          {langganan ? (
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <p className={label}>Paket</p>
                <p className={nilai}>{langganan.namaPaket ?? "-"}</p>
              </div>
              <div>
                <p className={label}>Harga Paket</p>
                <p className={nilai}>{formatRupiah(langganan.hargaBulanan)}</p>
              </div>
              <div>
                <p className={label}>Status</p>
                <p className={nilai}>{LABEL_LANGGANAN[langganan.status] ?? langganan.status}</p>
              </div>
              <div>
                <p className={label}>Berlaku Sampai</p>
                <p className={nilai}>{formatTanggal(langganan.tglBerakhir)}</p>
              </div>
            </div>
          ) : (
            <p className="mt-3 text-sm text-ink-soft dark:text-ink-faint">
              Toko ini belum punya langganan/paket.
            </p>
          )}
        </div>
      </div>
      {/* Daftar pengguna toko ini — CRUD + suspend dari panel pengelola */}
      <TokoPenggunaManager
        idToko={toko.id}
        pengguna={pengguna as TokoPenggunaRow[]}
        grups={grups.map((g) => g.namaGrup)}
      />
      {/* Invoice & log toko ini */}
      <section className="space-y-3">
        <h2 className="font-heading text-lg font-bold">Invoice Toko</h2>
        <TokoInvoiceTable idToko={toko.id} />
      </section>
      <section className="space-y-3">
        <h2 className="font-heading text-lg font-bold">Riwayat & Log Toko Ini</h2>
        <PlatformLogTable params={{ idtoko: String(toko.id) }} />
      </section>
    </div>
  );
}
