"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import GlassButton from "@/components/ui/GlassButton";
import GlassCard from "@/components/ui/GlassCard";
import GlassModal from "@/components/ui/GlassModal";
import { SelectInput } from "@/components/ui/form/Inputs";
import ImageUpload from "@/components/ui/form/ImageUpload";
import { EmptyState, SkeletonTable } from "@/components/ui/skeleton/Skeleton";
import { toastError, toastSuccess } from "@/components/ui/swal";
import { ambilJson, type ApiSukses } from "@/lib/queries";
import { tanggalWib } from "@/lib/format";
import type { InfoLangganan } from "@/lib/backend";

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
  UNPAID: {
    label: "Belum Dibayar",
    kelas: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  },
  MENUNGGU_VERIFIKASI: {
    label: "Menunggu Verifikasi",
    kelas: "bg-pv-lime/30 text-pv-ink dark:bg-pv-lime/15 dark:text-pv-lime",
  },
  PAID: {
    label: "Lunas",
    kelas: "bg-pv-lime text-pv-ink",
  },
  OVERDUE: { label: "Terlambat", kelas: "bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300" },
  DIBATALKAN: {
    label: "Dibatalkan",
    kelas: "bg-surface-muted text-ink-soft dark:bg-white/10 dark:text-ink-faint",
  },
};

function rupiah(n: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(n);
}

export default function BillingTokoClient() {
  const queryClient = useQueryClient();
  const [bayarTarget, setBayarTarget] = useState<InvoiceRow | null>(null);
  const [bukti, setBukti] = useState<File | null>(null);
  const [metode, setMetode] = useState("TRANSFER");
  const { data, isPending } = useQuery<BillingData>({
    queryKey: ["billing"],
    queryFn: async () => {
      try {
        const json = await ambilJson<ApiSukses<BillingData>>(
          "/api/billing",
          undefined,
          "Gagal memuat billing"
        );
        return json.data;
      } catch (e) {
        toastError(e instanceof Error && e.message ? e.message : "Tidak dapat terhubung ke server");
        throw e;
      }
    },
  });
  const kirimBuktiMutasi = useMutation({
    mutationFn: async (v: { idInvoice: number; metodePembayaran: string; bukti: File }) => {
      const fd = new FormData();
      fd.set("idInvoice", String(v.idInvoice));
      fd.set("metodePembayaran", v.metodePembayaran);
      fd.set("bukti", v.bukti);
      return ambilJson<ApiSukses<unknown>>(
        "/api/billing",
        { method: "POST", body: fd },
        "Gagal mengirim bukti"
      );
    },
    onSuccess: () => {
      toastSuccess("Bukti terkirim — menunggu verifikasi STRONEX");
      setBayarTarget(null);
      setBukti(null);
      void queryClient.invalidateQueries({ queryKey: ["billing"] });
    },
    onError: (e) => toastError(e.message),
  });
  function kirimBukti() {
    if (!bayarTarget || !bukti) return;
    kirimBuktiMutasi.mutate({
      idInvoice: bayarTarget.id,
      metodePembayaran: metode,
      bukti,
    });
  }
  function aksiInvoice(inv: InvoiceRow) {
    const bisaBayar = inv.status === "UNPAID" || inv.status === "OVERDUE";
    return (
      <>
        {bisaBayar && (
          <GlassButton
            ikon="fa-solid fa-upload"
            className="!px-3 !py-1.5 !text-xs"
            onClick={() => setBayarTarget(inv)}
          >
            Bayar
          </GlassButton>
        )}
        {inv.status === "MENUNGGU_VERIFIKASI" && inv.buktiUrl && (
          <a
            href={inv.buktiUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-[10px] border border-pv-ink/30 px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-pv-lime/40 dark:border-line-dark dark:hover:bg-pv-lime/15"
          >
            Lihat Bukti
          </a>
        )}
      </>
    );
  }
  if (isPending || !data) return <SkeletonTable rows={4} cols={5} />;
  const r = data.langganan;
  return (
    <div className="space-y-6">
      {/* Kartu paket aktif */}
      <GlassCard className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-ink-soft dark:text-ink-faint">Paket saat ini</p>
            <p className="font-heading text-xl font-bold">{r.namaPaket ?? "-"}</p>
            <p className="mt-0.5 text-xs text-ink-faint dark:text-ink-soft">
              Berlaku sampai{" "}
              {r.tglBerakhir ? tanggalWib(r.tglBerakhir) : "-"}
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
              <div
                key={rk.id}
                className="rounded-2xl border border-line bg-surface p-4 transition hover:border-pv-ink/30 dark:border-line-dark dark:bg-surface-dark dark:hover:border-pv-lime/30"
              >
                <p className="font-heading font-bold">{rk.namaBank}</p>
                <p className="font-data text-lg">{rk.noRekening}</p>
                <p className="text-xs text-ink-soft">a.n. {rk.atasNama}</p>
              </div>
            ))}
          </div>
        </GlassCard>
      )}
      {/* Daftar invoice */}
      <h2 className="pt-1 font-heading text-lg font-semibold">Riwayat Invoice</h2>
      {data.invoices.length === 0 ? (
        <EmptyState
          icon="fa-solid fa-file-invoice"
          title="Belum ada invoice"
          description="Invoice terbit otomatis tiap bulan atau saat trial berakhir."
        />
      ) : (
        <>
          <ul className="space-y-3 lg:hidden">
            {data.invoices.map((inv) => {
              const b = BADGE[inv.status] ?? BADGE.UNPAID;
              const bisaBayar = inv.status === "UNPAID" || inv.status === "OVERDUE";
              const adaAksi =
                bisaBayar || (inv.status === "MENUNGGU_VERIFIKASI" && Boolean(inv.buktiUrl));
              return (
                <li
                  key={inv.id}
                  className="rounded-2xl border border-line bg-surface p-4 shadow-soft dark:border-line-dark dark:bg-surface-dark"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-faint dark:text-ink-soft">
                        Nomor
                      </p>
                      <p className="mt-0.5 break-all font-data text-xs text-ink-soft dark:text-ink-faint">
                        {inv.nomorInvoice}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${b.kelas}`}>
                        {b.label}
                      </span>
                      {inv.catatan && (
                        <span className="text-[11px] italic text-destructive" title={inv.catatan}>
                          catatan admin
                        </span>
                      )}
                    </div>
                  </div>
                  <dl className="mt-3 grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-3">
                    <div>
                      <dt className="font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-faint dark:text-ink-soft">
                        Periode
                      </dt>
                      <dd className="mt-0.5 text-sm text-ink dark:text-slate-200">{inv.periode}</dd>
                    </div>
                    <div>
                      <dt className="font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-faint dark:text-ink-soft">
                        Total
                      </dt>
                      <dd className="mt-0.5 font-data text-sm text-ink dark:text-slate-200">
                        {rupiah(parseFloat(inv.total))}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-faint dark:text-ink-soft">
                        Jatuh Tempo
                      </dt>
                      <dd className="mt-0.5 text-sm text-ink dark:text-slate-200">
                        {tanggalWib(inv.jatuhTempo)}
                      </dd>
                    </div>
                  </dl>
                  {adaAksi && (
                    <div className="mt-3 flex flex-wrap justify-end gap-2 border-t border-line/70 pt-3 dark:border-line-dark/70">
                      {aksiInvoice(inv)}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <div className="hidden overflow-x-auto rounded-3xl border border-line bg-surface shadow-soft dark:border-line-dark dark:bg-surface-dark lg:block">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-pv-mist/60 text-xs uppercase text-ink-soft dark:border-line-dark dark:bg-white/[0.03] dark:text-ink-faint">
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
                  return (
                    <tr
                      key={inv.id}
                      className="border-b border-line transition-colors last:border-b-0 hover:bg-pv-lime/[0.12] dark:border-line-dark/70 dark:hover:bg-pv-lime/[0.05]"
                    >
                      <td className="px-4 py-3 font-data text-xs">{inv.nomorInvoice}</td>
                      <td className="px-4 py-3">{inv.periode}</td>
                      <td className="px-4 py-3 font-data">{rupiah(parseFloat(inv.total))}</td>
                      <td className="px-4 py-3">{tanggalWib(inv.jatuhTempo)}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${b.kelas}`}>
                          {b.label}
                        </span>
                        {inv.catatan && (
                          <span className="ml-2 text-[11px] italic text-destructive" title={inv.catatan}>
                            catatan admin
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">{aksiInvoice(inv)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
      {/* Modal bayar */}
      <GlassModal
        open={bayarTarget !== null}
        onClose={() => setBayarTarget(null)}
        title={`Bayar ${bayarTarget?.nomorInvoice ?? ""}`}
        size="sm"
      >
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
          <ImageUpload value={bukti} onChange={(f) => setBukti(f)} ariaLabel="Upload bukti transfer" />
          <div className="flex justify-end gap-2">
            <GlassButton varian="ghost" onClick={() => setBayarTarget(null)}>
              Batal
            </GlassButton>
            <GlassButton
              ikon="fa-solid fa-paper-plane"
              disabled={!bukti || kirimBuktiMutasi.isPending}
              onClick={kirimBukti}
            >
              {kirimBuktiMutasi.isPending ? "Mengirim…" : "Kirim Bukti"}
            </GlassButton>
          </div>
        </div>
      </GlassModal>
    </div>
  );
}
