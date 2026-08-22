"use client";

import { useCallback, useEffect, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import DataTable from "@/components/ui/DataTable";
import GlassButton from "@/components/ui/GlassButton";
import GlassModal from "@/components/ui/GlassModal";
import { TextInput } from "@/components/ui/form/Inputs";
import { SkeletonTable } from "@/components/ui/skeleton/Skeleton";
import { toastError, toastSuccess, confirmAksi } from "@/components/ui/swal";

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
  MENUNGGU_VERIFIKASI: "bg-blue-100 text-blue-800 dark:bg-blue-500/15 dark:text-blue-300",
  PAID: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
  OVERDUE: "bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300",
  DIBATALKAN: "bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-400",
};

/** Verifikasi pembayaran invoice + generate manual. */
export default function InvoiceManager() {
  const [data, setData] = useState<InvoiceRow[] | null>(null);
  const [bukti, setBukti] = useState<string | null>(null);
  const [tolakTarget, setTolakTarget] = useState<InvoiceRow | null>(null);
  const [alasan, setAlasan] = useState("");

  const muat = useCallback(async () => {
    try {
      const res = await fetch("/api/platform/invoice");
      const json = await res.json();
      if (json.ok) setData(json.data);
      else toastError("Gagal memuat invoice");
    } catch {
      toastError("Tidak dapat terhubung ke server");
    }
  }, []);

  useEffect(() => {
    void muat();
  }, [muat]);

  async function aksi(body: Record<string, unknown>, suksesMsg: string) {
    try {
      const res = await fetch("/api/platform/invoice", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!json.ok) {
        toastError(json.pesan ?? "Gagal");
        return false;
      }
      toastSuccess(suksesMsg);
      void muat();
      return true;
    } catch {
      toastError("Tidak dapat terhubung ke server");
      return false;
    }
  }

  const columns: Array<ColumnDef<InvoiceRow>> = [
    { accessorKey: "nomorInvoice", header: "Nomor", cell: (c) => <span className="font-data text-xs">{c.getValue<string>()}</span> },
    {
      id: "toko",
      header: "Toko",
      cell: (c) => c.row.original.toko?.nama ?? "-",
    },
    { accessorKey: "periode", header: "Periode", cell: (c) => <span className="font-data">{c.getValue<string>()}</span> },
    {
      accessorKey: "total",
      header: "Total",
      cell: (c) => (
        <span className="font-data font-semibold">
          {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(parseFloat(c.getValue<string>()))}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: (c) => (
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_BADGE[c.getValue<string>()] ?? ""}`}>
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
            className="cursor-pointer rounded-lg border border-primary/40 px-2.5 py-1.5 text-xs font-semibold text-primary hover:bg-primary/10"
          >
            Lihat
          </button>
        ) : (
          <span className="text-xs text-slate-400">—</span>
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
                  if (await confirmAksi(`Verifikasi ${inv.nomorInvoice}?`, "Langganan toko diperpanjang 30 hari.", "Ya, Verifikasi")) {
                    await aksi({ aksi: "verifikasi", idInvoice: inv.id }, `Invoice ${inv.nomorInvoice} diverifikasi & langganan diperpanjang`);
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
              className="cursor-pointer rounded-lg border border-black/10 px-2.5 py-1.5 text-xs text-slate-500 hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/10"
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
      {data === null ? (
        <SkeletonTable rows={6} cols={6} />
      ) : (
        <DataTable columns={columns} data={data} pageSize={12} emptyTitle="Belum ada invoice" />
      )}

      {/* Modal lihat bukti */}
      <GlassModal open={bukti !== null} onClose={() => setBukti(null)} title="Bukti Transfer" size="md">
        {bukti && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={bukti} alt="Bukti transfer" className="mx-auto max-h-[70vh] rounded-xl" />
        )}
      </GlassModal>

      {/* Modal alasan tolak */}
      <GlassModal open={tolakTarget !== null} onClose={() => setTolakTarget(null)} title={`Tolak ${tolakTarget?.nomorInvoice ?? ""}`} size="sm">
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
                if (await aksi({ aksi: "tolak", idInvoice: tolakTarget.id, alasan }, "Bukti ditolak — kembali UNPAID")) {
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
