"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CellContext, ColumnDef } from "@tanstack/react-table";
import DataTable from "@/components/ui/DataTable";
import FlatpickrCalendar from "@/components/ui/FlatpickrCalendar";
import GlassButton from "@/components/ui/GlassButton";
import { toastError, toastSuccess, confirmHapus } from "@/components/ui/swal";
import { ambilJson, type ApiSukses } from "@/lib/queries";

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
  usernameTransaksi?: string | null;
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
export default function RiwayatTransaksi({ apiPath, kodeField, judul, bolehHapus }: RiwayatTransaksiProps) {
  const queryClient = useQueryClient();
  const [rentang, setRentang] = useState<string[]>([]);
  const laporanHref = apiPath === "/api/penjualan" ? "/pos/laporan/penjualan" : "/pos/laporan/pembelian";
  const parameter = useMemo(
    () => ({
      dari: rentang.length === 2 && rentang[0] ? rentang[0].split("/").reverse().join("-") : "",
      sampai: rentang.length === 2 && rentang[1] ? rentang[1].split("/").reverse().join("-") : "",
    }),
    [rentang]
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
        <span className="font-data text-xs text-ink-soft dark:text-ink-faint">{c.getValue<string>()}</span>
      ),
    },
    {
      accessorKey: "tglWktTransaksi",
      header: "Tanggal",
      cell: (c) => {
        const v = c.getValue<string | null>();
        return v ? new Date(v).toLocaleString("id-ID", { dateStyle: "short", timeStyle: "short" }) : "-";
      },
    },
    {
      accessorKey: "usernameTransaksi",
      header: "Grup",
      cell: (c) => (
        <span
          className="text-xs font-medium text-ink-soft dark:text-slate-300"
          title="Grup pengguna yang tercatat saat transaksi"
        >
          {c.getValue<string | null>() || "-"}
        </span>
      ),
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
    {
      accessorKey: "totalQty",
      header: "Item",
      cell: (c) => <span className="font-data">{c.getValue<number>()}</span>,
    },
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
          <label className="mb-1.5 block text-sm font-medium text-ink-soft dark:text-slate-300">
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
        <GlassButton
          varian="ghost"
          ikon="fa-solid fa-arrows-rotate"
          onClick={() => {
            setRentang([]);
          }}
        >
          Reset
        </GlassButton>
        <Link
          href={laporanHref}
          className="inline-flex h-10 items-center gap-2 rounded-[14px] border border-line bg-surface px-4 text-sm font-semibold text-ink-soft shadow-soft transition hover:border-pv-ink/40 hover:bg-pv-lime/40 hover:text-ink dark:border-line-dark dark:bg-surface-dark dark:text-slate-300 dark:hover:bg-pv-lime/10 dark:hover:text-pv-lime"
        >
          <i className="fa-solid fa-chart-line text-xs" aria-hidden="true" />
          Lihat laporan
        </Link>
      </div>
      <DataTable
        url={apiPath}
        queryKey={["transaksi", apiPath]}
        params={parameter}
        columns={columns}
        pageSize={12}
        emptyTitle={`Belum ada ${judul.toLowerCase()}`}
        emptyDescription="Transaksi akan tampil di sini."
      />
    </div>
  );
}
