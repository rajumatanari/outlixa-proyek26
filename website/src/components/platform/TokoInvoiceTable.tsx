"use client";

import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import DataTable from "@/components/ui/DataTable";

interface InvoiceRow {
  id: number;
  nomorInvoice: string;
  periode: string;
  total: string;
  status: string;
  jatuhTempo: string | null;
}

const LABEL_STATUS: Record<string, string> = {
  MENUNGGU_VERIFIKASI: "Menunggu verifikasi",
  PAID: "Sudah dibayar",
  UNPAID: "Belum dibayar",
  DIBATALKAN: "Dibatalkan",
};

const BADGE_STATUS: Record<string, string> = {
  MENUNGGU_VERIFIKASI: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  PAID: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
  UNPAID: "bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300",
  DIBATALKAN: "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300",
};

function rupiah(nilai: string | number): string {
  const n = typeof nilai === "number" ? nilai : parseFloat(nilai);
  if (Number.isNaN(n)) return "-";
  return "Rp " + new Intl.NumberFormat("id-ID").format(n);
}

/** Daftar invoice untuk satu toko (server-side filter ?idtoko=). */
export default function TokoInvoiceTable({ idToko }: { idToko: number }) {
  const columns: ColumnDef<InvoiceRow, unknown>[] = useMemo(
    () => [
      {
        accessorKey: "nomorInvoice",
        header: "Nomor Invoice",
        cell: (c) => <span className="font-data text-xs">{c.getValue<string>()}</span>,
      },
      { accessorKey: "periode", header: "Periode" },
      {
        accessorKey: "total",
        header: "Total",
        cell: (c) => <span className="font-data">{rupiah(c.getValue<string>())}</span>,
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: (c) => {
          const s = c.getValue<string>();
          return (
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${BADGE_STATUS[s] ?? ""}`}>
              {LABEL_STATUS[s] ?? s}
            </span>
          );
        },
      },
      {
        accessorKey: "jatuhTempo",
        header: "Jatuh Tempo",
        cell: (c) => (
          <span className="font-data text-xs">
            {c.getValue<string | null>()
              ? new Date(c.getValue<string>()).toLocaleDateString("id-ID")
              : "-"}
          </span>
        ),
      },
    ],
    [],
  );

  return (
    <DataTable
      url="/api/platform/invoice"
      queryKey={["tokoInvoice", idToko]}
      params={{ idtoko: String(idToko) }}
      columns={columns}
      pageSize={5}
      emptyTitle="Belum ada invoice untuk toko ini"
    />
  );
}
