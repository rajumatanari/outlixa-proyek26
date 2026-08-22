"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import { EmptyState } from "@/components/ui/skeleton/Skeleton";

interface DataTableProps<T> {
  columns: ColumnDef<T, unknown>[];
  data: T[];
  /** Dipanggil saat data kosong — jika tidak diberikan pakai EmptyState default. */
  emptyState?: ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  globalFilter?: string;
  pageSize?: number;
}

/**
 * Tabel reusable TanStack Table untuk layar desktop (plan.md §4).
 * Jika data kosong → tabel TIDAK dirender; tampilkan info "Data belum ada".
 */
export default function DataTable<T>({
  columns,
  data,
  emptyState,
  emptyTitle = "Data belum ada",
  emptyDescription = "Belum ada data untuk ditampilkan.",
  emptyAction,
  globalFilter = "",
  pageSize = 10,
}: DataTableProps<T>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize,
  });

  const table = useReactTable({
    data,
    columns,
    state: { sorting, pagination, globalFilter },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    globalFilterFn: "includesString",
    autoResetPageIndex: true,
  });

  const rows = useMemo(() => table.getRowModel().rows, [table]);

  // ===== Aturan inti: data kosong → jangan render tabel =====
  if (data.length === 0) {
    return (
      <>
        {emptyState ?? (
          <EmptyState
            title={emptyTitle}
            description={emptyDescription}
            action={emptyAction}
          />
        )}
      </>
    );
  }

  const filteredRows = table.getFilteredRowModel().rows.length;

  return (
    <div className="w-full">
      <div className="overflow-x-auto rounded-2xl border border-white/20 bg-white/60 backdrop-blur-xl dark:border-white/10 dark:bg-white/5">
        <table className="w-full min-w-[640px] text-left text-sm text-slate-700 dark:text-slate-200">
          <thead>
            <tr className="border-b border-black/5 dark:border-white/10">
              {table.getHeaderGroups()[0]?.headers.map((header) => {
                const sortable = header.column.getCanSort();
                return (
                  <th
                    key={header.id}
                    className={`px-5 py-3.5 font-heading text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 ${
                      sortable ? "cursor-pointer select-none" : ""
                    }`}
                    onClick={sortable ? header.column.getToggleSortingHandler() : undefined}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )}
                      {sortable && (
                        <i
                          className={`fa-solid ${
                            header.column.getIsSorted() === "asc"
                              ? "fa-arrow-up-short-wide"
                              : header.column.getIsSorted() === "desc"
                                ? "fa-arrow-down-wide-short"
                                : "fa-sort text-[10px] opacity-40"
                          }`}
                          aria-hidden="true"
                        />
                      )}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.id}
                className="border-b border-black/5 transition-colors last:border-b-0 hover:bg-black/[0.03] dark:border-white/5 dark:hover:bg-white/[0.04]"
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-5 py-3.5">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filteredRows > pageSize && (
        <div className="mt-4 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>
            Menampilkan {rows.length} dari {filteredRows} data
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              aria-label="Halaman sebelumnya"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-black/10 bg-white/60 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
            >
              <i className="fa-solid fa-chevron-left" aria-hidden="true" />
            </button>
            <span>
              Hal. {table.getState().pagination.pageIndex + 1} /{" "}
              {table.getPageCount()}
            </span>
            <button
              type="button"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              aria-label="Halaman berikutnya"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-black/10 bg-white/60 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
            >
              <i className="fa-solid fa-chevron-right" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
