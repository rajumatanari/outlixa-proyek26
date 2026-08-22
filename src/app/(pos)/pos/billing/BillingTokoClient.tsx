"use client";

import { useCallback, useEffect, useState } from "react";
import GlassButton from "@/components/ui/GlassButton";
import GlassCard from "@/components/ui/GlassCard";
import GlassModal from "@/components/ui/GlassModal";
import { SelectInput } from "@/components/ui/form/Inputs";
import ImageUpload from "@/components/ui/form/ImageUpload";
import { EmptyState, SkeletonTable } from "@/components/ui/skeleton/Skeleton";
import { toastError, toastSuccess } from "@/components/ui/swal";
import type { InfoLangganan } from "@/lib/tenant";

interface InvoiceRow {
  id: number;
  nomorInvoice: string;
  periode: string;
  total: string;
  status: string;
  jatuhTempo: string;
  buktiUrl: string | null;
  catatan: string | null;
  metodePembayaran: string | null;
}
interface RekeningRow {
  id: number;
  namaBank: string;
  noRekening: string;
  atasNama: string;
}

interface BillingData {
  langganan: InfoLangganan;
  invoices: InvoiceRow[];
  rekening: RekeningRow[];
  identitas: { namatoko: string; alamattoko: string | null; nomortelptoko: string | null } | null;
}

const BADGE: Record<string, { label: string; kelas: string }> = {
  UNPAID: { label: "Belum Dibayar", kelas: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300" },
  MENUNGGU_VERIFIKASI: { label: "Menunggu Verifikasi", kelas: "bg-blue-100 text-blue-800 dark:bg-blue-500/15 dark:text-blue-300" },
  PAID: { label: "Lunas", kelas: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300" },
  OVERDUE: { label: "Terlambat", kelas: "bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300" },
  DIBATALKAN: { label: "Dibatalkan", kelas: "bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-400" },
};

function rupiah(n: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n);
}

export default function BillingTokoClient() {
  const [data, setData] = useState<BillingData | null>(null);
  const [bayarTarget, setBayarTarget] = useState<InvoiceRow | null>(null);
  const [bukti, setBukti] = useState<File | null>(null);
  const [metode, setMetode] = useState("TRANSFER");
  const [loading, setLoading] = useState(false);

  const muat = useCallback(async () => {
    try {
      const res = await fetch("/api/billing");
      const json = await res.json();
      if (!json.ok) {
        toastError("Gagal memuat billing");
        return;
      }
      setData(json.data);
    } catch {
      toastError("Tidak dapat terhubung ke server");
    }
  }, []);

  useEffect(() => {
    void muat();
  }, [muat]);

  async function kirimBukti() {
    if (!bayarTarget || !bukti) return;
    setLoading(true);
    try {
      const fd = new FormData();
      fd.set("idInvoice", String(bayarTarget.id));
      fd.set("metodePembayaran", metode);
      fd.set("bukti", bukti);
      const res = await fetch("/api/billing", { method: "POST", body: fd });
      const json = await res.json();
      if (!json.ok) {
        toastError(json.pesan ?? "Gagal mengirim bukti");
        return;
      }
      toastSuccess("Bukti terkirim — menunggu verifikasi MediaSoft");
      setBayarTarget(null);
      setBukti(null);
      void muat();
    } catch {
      toastError("Tidak dapat terhubung ke server");
    } finally {
      setLoading(false);
    }
  }

  if (data === null) return <SkeletonTable rows={4} cols={5} />;

  const r = data.langganan;

  return (
    <div className="space-y-6">
      {/* Kartu paket aktif */}
      <GlassCard className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Paket saat ini</p>
            <p className="font-heading text-xl font-bold">{r.namaPaket ?? "-"}</p>
            <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
              Berlaku sampai{" "}
              {r.tglBerakhir
                ? new Date(r.tglBerakhir).toLocaleDateString("id-ID", { dateStyle: "long" })
                : "-"}
              {r.sisaHari !== null && r.sisaHari >= 0 ? ` · sisa ${r.sisaHari} hari` : ""}
            </p>
          </div>
        </div>
      </GlassCard>

      {/* Rekening pembayaran */}
      {data.rekening.length > 0 && (
        <GlassCard className="p-5">
          <h3 className="mb-3 flex items-center gap-2 font-heading text-base font-semibold">
            <i className="fa-solid fa-building-columns text-primary" aria-hidden="true" />
            Rekening Pembayaran Resmi
          </h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.rekening.map((rk) => (
              <div key={rk.id} className="rounded-xl border border-black/10 bg-white/60 p-4 dark:border-white/10 dark:bg-white/5">
                <p className="font-heading font-bold">{rk.namaBank}</p>
                <p className="font-data text-lg">{rk.noRekening}</p>
                <p className="text-xs text-slate-500">a.n. {rk.atasNama}</p>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {/* Daftar invoice */}
      <h2 className="pt-1 font-heading text-lg font-semibold">Riwayat Invoice</h2>
      {data.invoices.length === 0 ? (
        <EmptyState icon="fa-solid fa-file-invoice" title="Belum ada invoice" description="Invoice terbit otomatis tiap bulan atau saat trial berakhir." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/20 bg-white/60 backdrop-blur-xl dark:border-white/10 dark:bg-white/5">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-black/5 text-xs uppercase text-slate-500 dark:border-white/10 dark:text-slate-400">
                <th className="px-4 py-3 font-heading">Nomor</th>
                <th className="px-4 py-3 font-heading">Periode</th>
                <th className="px-4 py-3 font-heading">Total</th>
                <th className="px-4 py-3 font-heading">Jatuh Tempo</th>
                <th className="px-4 py-3 font-heading">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {data.invoices.map((inv) => {
                const b = BADGE[inv.status] ?? BADGE.UNPAID;
                const bisaBayar = inv.status === "UNPAID" || inv.status === "OVERDUE";
                return (
                  <tr key={inv.id} className="border-b border-black/5 last:border-b-0 dark:border-white/5">
                    <td className="px-4 py-3 font-data text-xs">{inv.nomorInvoice}</td>
                    <td className="px-4 py-3">{inv.periode}</td>
                    <td className="px-4 py-3 font-data">{rupiah(parseFloat(inv.total))}</td>
                    <td className="px-4 py-3">{new Date(inv.jatuhTempo).toLocaleDateString("id-ID")}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${b.kelas}`}>{b.label}</span>
                      {inv.catatan && (
                        <span className="ml-2 text-[11px] italic text-destructive" title={inv.catatan}>
                          catatan admin
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {bisaBayar && (
                        <GlassButton ikon="fa-solid fa-upload" className="!px-3 !py-1.5 !text-xs" onClick={() => setBayarTarget(inv)}>
                          Bayar
                        </GlassButton>
                      )}
                      {inv.status === "MENUNGGU_VERIFIKASI" && inv.buktiUrl && (
                        <a href={inv.buktiUrl} target="_blank" rel="noreferrer" className="rounded-lg border border-primary/40 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/10">
                          Lihat Bukti
                        </a>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal bayar */}
      <GlassModal open={bayarTarget !== null} onClose={() => setBayarTarget(null)} title={`Bayar ${bayarTarget?.nomorInvoice ?? ""}`} size="sm">
        <div className="space-y-4">
          <SelectInput
            id="metode"
            label="Metode Pembayaran"
            options={[
              { value: "TRANSFER", label: "Transfer Bank" },
              { value: "QRIS", label: "QRIS" },
            ]}
            value={metode}
            onChange={(e) => setMetode(e.target.value)}
          />
          <ImageUpload
            value={bukti}
            onChange={(f) => setBukti(f)}
            ariaLabel="Upload bukti transfer"
          />
          <div className="flex justify-end gap-2">
            <GlassButton varian="ghost" onClick={() => setBayarTarget(null)}>
              Batal
            </GlassButton>
            <GlassButton ikon="fa-solid fa-paper-plane" disabled={!bukti || loading} onClick={kirimBukti}>
              {loading ? "Mengirim…" : "Kirim Bukti"}
            </GlassButton>
          </div>
        </div>
      </GlassModal>
    </div>
  );
}
