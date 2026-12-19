"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import DataTable from "@/components/ui/DataTable";
import { toastError, toastSuccess, confirmAksi } from "@/components/ui/swal";
import { ambilJson, type ApiSukses } from "@/lib/queries";
import moment from "moment-timezone";
import { TZ } from "@/lib/format";

interface TokoRow {
  id: number;
  slug: string;
  namaToko: string;
  emailOwner: string;
  status: "TRIAL" | "AKTIF" | "SUSPENDED";
  jumlahUser: number;
  dibuatPada: string | null;
}

const BADGE: Record<string, string> = {
  TRIAL: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  AKTIF: "bg-pv-lime/60 text-ink dark:bg-pv-lime/15 dark:text-pv-lime",
  SUSPENDED: "bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300",
};

/** Kelola toko: suspend / aktifkan + buat invoice manual. */
export default function TokoManager() {
  const qc = useQueryClient();
  const [periode, setPeriode] = useState(moment.tz(TZ).format("YYYY-MM"));
  const ubahStatusMutasi = useMutation({
    mutationFn: async (v: { t: TokoRow; baru: TokoRow["status"] }) =>
      ambilJson<ApiSukses<unknown>>(
        "/api/platform/toko",
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: v.t.id, status: v.baru }),
        },
        "Gagal"
      ),
    onSuccess: (_d, v) => {
      toastSuccess(`Status "${v.t.namaToko}" → ${v.baru}`);
      void qc.invalidateQueries({ queryKey: ["toko"] });
    },
    onError: (e) => toastError(e.message),
  });
  async function ubahStatus(t: TokoRow, baru: TokoRow["status"]) {
    if (
      !(await confirmAksi(
        `${baru === "SUSPENDED" ? "Suspend" : "Ubah status"} "${t.namaToko}" menjadi ${baru}?`,
        undefined,
        "Ya, Lanjutkan"
      ))
    )
      return;
    ubahStatusMutasi.mutate({ t, baru });
  }
  const buatInvoiceMutasi = useMutation({
    mutationFn: async (t: TokoRow) =>
      ambilJson<ApiSukses<{ nomorInvoice?: string }>>(
        "/api/platform/invoice",
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ aksi: "generate", idToko: t.id, periode }),
        },
        "Gagal"
      ),
    onSuccess: (json) => {
      toastSuccess(json.pesan ?? `Invoice ${json.data?.nomorInvoice ?? ""} dibuat`);
      void qc.invalidateQueries({ queryKey: ["toko"] });
    },
    onError: (e) => toastError(e.message),
  });
  function buatInvoice(t: TokoRow) {
    buatInvoiceMutasi.mutate(t);
  }
  const columns: ColumnDef<TokoRow, unknown>[] = [
    {
      accessorKey: "namaToko",
      header: "Nama Toko",
      cell: (c) => (
        <span>
          <span className="block font-semibold">{c.getValue<string>()}</span>
          <span className="font-data text-[11px] text-ink-faint">{c.row.original.slug}</span>
        </span>
      ),
    },
    { accessorKey: "emailOwner", header: "Email Owner" },
    {
      accessorKey: "jumlahUser",
      header: "User",
      cell: (c) => <span className="font-data">{c.getValue<number>()}</span>,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: (c) => {
        const s = c.getValue<string>();
        return <span className={`rounded-full px-3 py-1 text-xs font-semibold ${BADGE[s] ?? ""}`}>{s}</span>;
      },
    },
    {
      id: "aksi",
      header: "",
      enableSorting: false,
      cell: (c) => {
        const t = c.row.original;
        return (
          <div className="flex flex-wrap justify-end gap-1.5">
            <Link
              href={`/platform/toko/${t.id}`}
              title="Detail & pantauan toko"
              className="cursor-pointer rounded-[10px] border border-pv-ink/30 px-2.5 py-1.5 text-xs font-semibold text-ink transition hover:bg-pv-lime/40 dark:border-line-dark dark:hover:bg-pv-lime/15"
            >
              <i className="fa-solid fa-gauge-high mr-1" aria-hidden="true" />
              Detail
            </Link>
            <input
              type="month"
              value={periode}
              onChange={(e) => setPeriode(e.target.value)}
              aria-label="Periode invoice"
              className="rounded-[10px] border border-line bg-surface px-2 py-1 font-data text-xs focus:border-pv-ink focus:outline-none focus:ring-2 focus:ring-pv-lime/60 dark:border-line-dark dark:bg-surface-dark"
            />
            <button
              type="button"
              onClick={() => buatInvoice(t)}
              title="Generate invoice periode"
              className="cursor-pointer rounded-[10px] border border-pv-ink/30 px-2.5 py-1.5 text-xs font-semibold text-ink transition hover:bg-pv-lime/40 dark:border-line-dark dark:hover:bg-pv-lime/15"
            >
              <i className="fa-solid fa-file-invoice mr-1" aria-hidden="true" />
              Inv
            </button>
            {t.status !== "SUSPENDED" ? (
              <button
                type="button"
                onClick={() => ubahStatus(t, "SUSPENDED")}
                className="cursor-pointer rounded-[10px] border border-destructive/40 px-2.5 py-1.5 text-xs font-semibold text-destructive transition hover:bg-destructive/10"
              >
                <i className="fa-solid fa-ban mr-1" aria-hidden="true" />
                Suspend
              </button>
            ) : (
              <button
                type="button"
                onClick={() => ubahStatus(t, "AKTIF")}
                className="cursor-pointer rounded-[10px] border border-pv-ink/30 px-2.5 py-1.5 text-xs font-semibold text-ink transition hover:bg-pv-lime/40 dark:border-line-dark dark:text-pv-lime dark:hover:bg-pv-lime/15"
              >
                <i className="fa-solid fa-check mr-1" aria-hidden="true" />
                Aktifkan
              </button>
            )}
          </div>
        );
      },
    },
  ];
  return (
    <DataTable
      url="/api/platform/toko"
      queryKey="toko"
      columns={columns}
      pageSize={12}
      emptyTitle="Belum ada toko terdaftar"
    />
  );
}
