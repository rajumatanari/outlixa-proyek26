"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import DataTable from "@/components/ui/DataTable";
import GlassButton from "@/components/ui/GlassButton";
import GlassModal from "@/components/ui/GlassModal";
import { TextInput } from "@/components/ui/form/Inputs";
import { toastError, toastSuccess, confirmAksi } from "@/components/ui/swal";
import { ambilJson, type ApiSukses } from "@/lib/queries";

interface InvoiceRow {
  id: number;
  nomorInvoice: string;
  periode: string;
  total: string;
  status: "UNPAID" | "MENUNGGU_VERIFIKASI" | "PAID" | "OVERDUE" | "DIBATALKAN";
  jatuhTempo: string;
  buktiUrl: string | null;
  catatan: string | null;
  toko: { id: number; slug: string; nama: string } | null;
}

const STATUS_BADGE: Record<string, string> = {
  UNPAID: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  MENUNGGU_VERIFIKASI: "bg-pv-lime/30 text-pv-ink dark:bg-pv-lime/15 dark:text-pv-lime",
  PAID: "bg-pv-lime text-pv-ink",
  OVERDUE: "bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300",
  DIBATALKAN: "bg-surface-muted text-ink-soft dark:bg-white/10 dark:text-ink-faint",
};

/** Verifikasi pembayaran invoice + generate manual. */
export default function InvoiceManager() {
  const qc = useQueryClient();
  const [bukti, setBukti] = useState<string | null>(null);
  const [tolakTarget, setTolakTarget] = useState<InvoiceRow | null>(null);
  const [alasan, setAlasan] = useState("");
  const aksiMutasi = useMutation({
    mutationFn: async (v: { body: Record<string, unknown>; suksesMsg: string }) =>
      ambilJson<ApiSukses<unknown>>(
        "/api/platform/invoice",
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(v.body),
        },
        "Gagal"
      ),
    onSuccess: (_d, v) => {
      toastSuccess(v.suksesMsg);
      void qc.invalidateQueries({ queryKey: ["invoice"] });
    },
    onError: (e) => toastError(e.message),
  });
  async function aksi(body: Record<string, unknown>, suksesMsg: string): Promise<boolean> {
    try {
      await aksiMutasi.mutateAsync({ body, suksesMsg });
      return true;
    } catch {
      // pesan sudah ditampilkan onError
      return false;
    }
  }
  const columns: Array<ColumnDef<InvoiceRow>> = [
    {
      accessorKey: "nomorInvoice",
      header: "Nomor",
      cell: (c) => <span className="font-data text-xs">{c.getValue<string>()}</span>,
    },
    {
      id: "toko",
      header: "Toko",
      cell: (c) => c.row.original.toko?.nama ?? "-",
    },
    {
      accessorKey: "periode",
      header: "Periode",
      cell: (c) => <span className="font-data">{c.getValue<string>()}</span>,
    },
    {
      accessorKey: "total",
      header: "Total",
      cell: (c) => (
        <span className="font-data font-semibold">
          {new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
          }).format(parseFloat(c.getValue<string>()))}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: (c) => (
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_BADGE[c.getValue<string>()] ?? ""}`}
        >
          {c.getValue<string>().replace("_", " ")}
        </span>
      ),
    },
    {
      id: "bukti",
      header: "Bukti",
      enableSorting: false,
      cell: (c) =>
        c.row.original.buktiUrl ? (
          <button
            type="button"
            onClick={() => setBukti(c.row.original.buktiUrl)}
            className="cursor-pointer rounded-[10px] border border-pv-ink/30 px-2.5 py-1.5 text-xs font-semibold text-ink transition hover:bg-pv-lime/40 dark:border-line-dark dark:hover:bg-pv-lime/15"
          >
            Lihat
          </button>
        ) : (
          <span className="text-xs text-ink-faint">—</span>
        ),
    },
    {
      id: "aksi",
      header: "",
      enableSorting: false,
      cell: (c) => {
        const inv = c.row.original;
        if (inv.status === "MENUNGGU_VERIFIKASI") {
          return (
            <div className="flex justify-end gap-1.5">
              <GlassButton
                varian="success"
                ikon="fa-solid fa-check"
                className="!px-3 !py-1.5 !text-xs"
                onClick={async () => {
                  if (
                    await confirmAksi(
                      `Verifikasi ${inv.nomorInvoice}?`,
                      "Langganan toko diperpanjang 30 hari.",
                      "Ya, Verifikasi"
                    )
                  ) {
                    await aksi(
                      { aksi: "verifikasi", idInvoice: inv.id },
                      `Invoice ${inv.nomorInvoice} diverifikasi & langganan diperpanjang`
                    );
                  }
                }}
              >
                Verifikasi
              </GlassButton>
              <button
                type="button"
                onClick={() => {
                  setTolakTarget(inv);
                  setAlasan("");
                }}
                className="cursor-pointer rounded-xl border border-destructive/40 px-3 py-1.5 text-xs font-semibold text-destructive hover:bg-red-50 dark:hover:bg-red-500/10"
              >
                Tolak
              </button>
            </div>
          );
        }
        if (inv.status === "UNPAID" || inv.status === "OVERDUE") {
          return (
            <button
              type="button"
              onClick={async () => {
                if (await confirmAksi(`Batalkan ${inv.nomorInvoice}?`, undefined, "Ya, Batalkan")) {
                  await aksi({ aksi: "batalkan", idInvoice: inv.id }, "Invoice dibatalkan");
                }
              }}
              className="cursor-pointer rounded-lg border border-line px-2.5 py-1.5 text-xs text-ink-soft hover:bg-surface-muted dark:border-line-dark dark:hover:bg-surface-muted/10"
            >
              Batalkan
            </button>
          );
        }
        return null;
      },
    },
  ];
  return (
    <>
      <DataTable
        url="/api/platform/invoice"
        queryKey="invoice"
        columns={columns}
        pageSize={12}
        emptyTitle="Belum ada invoice"
      />
      {/* Modal lihat bukti */}
      <GlassModal open={bukti !== null} onClose={() => setBukti(null)} title="Bukti Transfer" size="md">
        {bukti && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={bukti} alt="Bukti transfer" className="mx-auto max-h-[70vh] rounded-xl" />
        )}
      </GlassModal>
      {/* Modal alasan tolak */}
      <GlassModal
        open={tolakTarget !== null}
        onClose={() => setTolakTarget(null)}
        title={`Tolak ${tolakTarget?.nomorInvoice ?? ""}`}
        size="sm"
      >
        <div className="space-y-4">
          <TextInput
            id="alasan"
            label="Alasan Penolakan"
            placeholder="Contoh: bukti tidak jelas"
            value={alasan}
            onChange={(e) => setAlasan(e.target.value)}
          />
          <div className="flex justify-end">
            <GlassButton
              varian="danger"
              disabled={alasan.trim().length < 3}
              onClick={async () => {
                if (!tolakTarget) return;
                if (
                  await aksi(
                    { aksi: "tolak", idInvoice: tolakTarget.id, alasan },
                    "Bukti ditolak — kembali UNPAID"
                  )
                ) {
                  setTolakTarget(null);
                }
              }}
            >
              Tolak Bukti
            </GlassButton>
          </div>
        </div>
      </GlassModal>
    </>
  );
}
