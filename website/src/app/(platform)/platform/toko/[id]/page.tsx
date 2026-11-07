import Link from "next/link";
import { apiGet, sesiPlatform } from "@/lib/backend";
import TokoStatusActions from "@/components/platform/TokoStatusActions";
import TokoInvoiceTable from "@/components/platform/TokoInvoiceTable";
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
  pengguna: Array<{
    id: number;
    namaPengguna: string;
    email: string;
    namaLengkap: string | null;
    grup: string;
    statusUser: string;
    terakhirLogin: string | null;
    induk: boolean;
  }>;
}

const LABEL_STATUS: Record<string, string> = {
  AKTIF: "Aktif",
  TRIAL: "Uji Coba",
  SUSPENDED: "Ditangguhkan (Suspend)",
};

const BADGE_STATUS: Record<string, string> = {
  AKTIF: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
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

  const { toko, jumlahUser, langganan, statistik, pengguna } = api;

  const LABEL_STATUS_USER: Record<string, string> = {
    Aktif: "Aktif",
    TidakAktif: "Tidak Aktif",
  };

  const kartu =
    "rounded-2xl border border-black/5 bg-white/70 p-5 backdrop-blur-xl dark:border-white/10 dark:bg-white/5";
  const label = "text-xs font-semibold uppercase tracking-wide text-slate-400";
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
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${BADGE_STATUS[toko.status] ?? ""}`}>
              {LABEL_STATUS[toko.status] ?? toko.status}
            </span>
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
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
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <p className={label}>Email Owner</p>
              <p className={nilai}>{toko.emailOwner}</p>
            </div>
            <div>
              <p className={label}>Telepon</p>
              <p className={nilai}>{toko.telepon || "-"}</p>
            </div>
            <div>
              <p className={label}>Alamat</p>
              <p className={nilai}>{toko.alamat || "-"}</p>
            </div>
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
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              Toko ini belum punya langganan/paket.
            </p>
          )}
        </div>
      </div>

      {/* Daftar pengguna toko ini */}
      <section className={kartu}>
        <h2 className="font-heading text-base font-bold">
          Pengguna Toko <span className="text-slate-400">({pengguna.length})</span>
        </h2>
        {pengguna.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Belum ada pengguna.</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-slate-400">
                  <th className="pb-2 pr-3 font-semibold">Pengguna</th>
                  <th className="pb-2 pr-3 font-semibold">Email</th>
                  <th className="pb-2 pr-3 font-semibold">Grup</th>
                  <th className="pb-2 pr-3 font-semibold">Status</th>
                  <th className="pb-2 font-semibold">Login Terakhir</th>
                </tr>
              </thead>
              <tbody>
                {pengguna.map((u) => (
                  <tr key={u.id} className="border-t border-black/5 dark:border-white/10">
                    <td className="py-2 pr-3">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold">{u.namaPengguna}</span>
                        {u.induk && (
                          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                            Pemilik
                          </span>
                        )}
                        {u.namaLengkap && (
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            ({u.namaLengkap})
                          </span>
                        )}
                      </span>
                    </td>
                    <td className="py-2 pr-3 font-data text-xs">{u.email}</td>
                    <td className="py-2 pr-3">
                      <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                        {u.grup}
                      </span>
                    </td>
                    <td className="py-2 pr-3">
                      <span
                        className={`text-xs font-semibold ${
                          LABEL_STATUS_USER[u.statusUser] === "Aktif"
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-slate-400"
                        }`}
                      >
                        {LABEL_STATUS_USER[u.statusUser] ?? u.statusUser}
                      </span>
                    </td>
                    <td className="py-2 font-data text-xs">
                      {u.terakhirLogin
                        ? new Date(u.terakhirLogin).toLocaleString("id-ID")
                        : "Belum pernah login"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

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
