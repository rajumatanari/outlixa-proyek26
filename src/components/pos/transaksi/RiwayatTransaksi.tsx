"use client";

import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CellContext, ColumnDef } from "@tanstack/react-table";
import DataTable from "@/components/ui/DataTable";
import FlatpickrCalendar from "@/components/ui/FlatpickrCalendar";
import GlassButton from "@/components/ui/GlassButton";
import { EmptyState, SkeletonTable } from "@/components/ui/skeleton/Skeleton";
import { toastError, toastSuccess, confirmHapus } from "@/components/ui/swal";
import { ambilJson, useApiList, type ApiSukses } from "@/lib/queries";

type ColumnContext = CellContext<HeaderTransaksi, unknown>;
interface CellCtx {
  row: { original: HeaderTransaksi };
}

interface HeaderTransaksi {
  id: number;
  kdTansaksiJual?: string;
  kdTansaksiBeli?: string;
  tglWktTransaksi: string | null;
  totalQty: number;
  subTotal: string;
  jenisPembayaran?: string;
  deskripsi: string | null;
}

interface RiwayatTransaksiProps {
  apiPath: "/api/penjualan" | "/api/pembelian";
  kodeField: "kdTansaksiJual" | "kdTansaksiBeli";
  judul: string;
  bolehHapus: boolean;
}

function rupiah(n: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(n);
}

/** Tabel riwayat transaksi generik dengan filter tanggal flatpickr range. */
export default function RiwayatTransaksi({
  apiPath,
  kodeField,
  judul,
  bolehHapus,
}: RiwayatTransaksiProps) {
  const queryClient = useQueryClient();
  const [rentang, setRentang] = useState<string[]>([]);

  const parameter = useMemo(() => {
    const qs = new URLSearchParams();
    if (rentang.length === 2) {
      if (rentang[0]) qs.set("dari", rentang[0].split("/").reverse().join("-"));
      if (rentang[1]) qs.set("sampai", rentang[1].split("/").reverse().join("-"));
    }
    return { dari: qs.get("dari") ?? "", sampai: qs.get("sampai") ?? "", qs: qs.toString() };
  }, [rentang]);

  const { data, isPending } = useApiList<HeaderTransaksi>(
    ["transaksi", { apiPath, dari: parameter.dari, sampai: parameter.sampai }],
    `${apiPath}?${parameter.qs}`,
  );

  const hapusMutasi = useMutation({
    mutationFn: async (row: HeaderTransaksi) =>
      ambilJson<ApiSukses<unknown>>(`${apiPath}?id=${row.id}`, { method: "DELETE" }, "Gagal menghapus"),
    onSuccess: () => {
      toastSuccess("Transaksi dihapus & stok dikembalikan");
      void queryClient.invalidateQueries({ queryKey: ["transaksi"] });
      void queryClient.invalidateQueries({ queryKey: ["barang"] });
      void queryClient.invalidateQueries({ queryKey: ["kasirBarang"] });
    },
    onError: (e) => toastError(e.message),
  });

  async function hapus(row: HeaderTransaksi) {
    if (!(await confirmHapus(`Hapus ${row[kodeField]}?`, "Stok akan dikembalikan otomatis."))) return;
    hapusMutasi.mutate(row);
  }

  const columns: ColumnDef<HeaderTransaksi, unknown>[] = [
    {
      accessorKey: kodeField,
      header: "Kode",
      cell: (c) => (
        <span className="font-data text-xs text-slate-500 dark:text-slate-400">
          {c.getValue<string>()}
        </span>
      ),
    },
    {
      accessorKey: "tglWktTransaksi",
      header: "Tanggal",
      cell: (c) => {
        const v = c.getValue<string | null>();
        return v
          ? new Date(v).toLocaleString("id-ID", { dateStyle: "short", timeStyle: "short" })
          : "-";
      },
    },
    ...(apiPath === "/api/penjualan"
      ? [
          {
            accessorKey: "jenisPembayaran",
            header: "Metode",
            cell: (c: ColumnContext) => (
              <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                {c.getValue<string>() || "-"}
              </span>
            ),
          } satisfies ColumnDef<HeaderTransaksi, unknown>,
        ]
      : []),
    { accessorKey: "totalQty", header: "Item", cell: (c) => <span className="font-data">{c.getValue<number>()}</span> },
    {
      accessorKey: "subTotal",
      header: "Total",
      cell: (c) => (
        <span className="font-data font-semibold">{rupiah(parseFloat(c.getValue<string>()))}</span>
      ),
    },
    ...(bolehHapus
      ? [
          {
            id: "aksi",
            header: "",
            enableSorting: false,
            cell: (c: CellCtx) => (
              <button
                type="button"
                onClick={() => hapus(c.row.original)}
                className="cursor-pointer rounded-lg border border-destructive/40 px-3 py-1.5 text-xs font-semibold text-destructive transition hover:bg-red-50 dark:hover:bg-red-500/10"
              >
                <i className="fa-solid fa-trash-can mr-1.5" aria-hidden="true" />
                Hapus
              </button>
            ),
          } satisfies ColumnDef<HeaderTransaksi, unknown>,
        ]
      : []),
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="w-full max-w-72">
          <label className="mb-1.5 block text-sm font-medium text-slate-600 dark:text-slate-300">
            Filter Tanggal
          </label>
          <FlatpickrCalendar
            mode="range"
            value={rentang}
            placeholder="Semua tanggal — pilih rentang"
            ariaLabel="Filter rentang tanggal transaksi"
            onChange={(v) => {
              const arr = Array.isArray(v) ? v : [v];
              setRentang(arr);
            }}
          />
        </div>
        <GlassButton varian="ghost" ikon="fa-solid fa-arrows-rotate" onClick={() => { setRentang([]); }}>
          Reset
        </GlassButton>
      </div>

      {isPending ? (
        <SkeletonTable rows={6} cols={5} />
      ) : (data ?? []).length === 0 ? (
        <EmptyState icon="fa-solid fa-receipt" title={`Belum ada ${judul.toLowerCase()}`} description="Transaksi akan tampil di sini." />
      ) : (
        <DataTable columns={columns} data={data ?? []} pageSize={12} />
      )}
    </div>
  );
}
