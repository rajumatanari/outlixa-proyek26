"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type Row,
  type SortingState,
} from "@tanstack/react-table";
import { ambilJson, type ApiSukses } from "@/lib/queries";
import { EmptyState } from "@/components/ui/skeleton/Skeleton";

/**
 * Tabel reusable TanStack Table untuk layar desktop (plan.md §4).
 *
 * DUA MODE:
 * 1. SERVER-SIDE (utama): beri `url` + `queryKey` → komponen mem-fetch
 *   `?page=1&limit=10&q=...` sendiri (dengan debounce pencarian), membuat
 *   kolom `#` (nomor urut = (halaman-1)*limit + baris + 1, hitungan kode —
 *   bukan dari DB), info jumlah, input pencarian, dan paginasi.
 *   Respons API: { ok, data: [...], total } (lihat lib/list-server.ts).
 * 2. CLIENT-SIDE (warisan): beri `data` → perilaku lama (filter + paginasi
 *   di browser) untuk komponen yang belum berimigrasi.
 *
 * Jika data kosong → tabel TIDAK dirender; tampilkan info "Data belum ada".
 */

interface DataTableProps<T> {
  columns: ColumnDef<T, unknown>[];
  /* --- mode SERVER-SIDE --- */
  /** Endpoint list (mis. "/api/barang") — wajib beserta queryKey saat mode server. */
  url?: string;
  /** Kunci pertama TanStack Query (mis. "barang" atau ["master","satuan"]). */
  queryKey?: string | (string | number)[];
  /** Param ekstra (mis. { dari, sampai }) ikut tiap fetch. */
  params?: Record<string, string | undefined>;
  /** Ubah bentuk row API sebelum dipakai. */
  peta?: (rows: unknown[]) => T[];
  /** false → query tidak dijalankan. */
  enabled?: boolean;
  /* --- mode CLIENT-SIDE (warisan) --- */
  data?: T[];
  /** Prop lama: teks filter global dari induk. */
  globalFilter?: string;
  /* --- bersama --- */
  pageSize?: number;
  emptyState?: ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
}

export default function DataTable<T>({
  columns,
  url,
  queryKey,
  params,
  peta,
  enabled = true,
  data,
  globalFilter = "",
  pageSize = 10,
  emptyState,
  emptyTitle = "Data belum ada",
  emptyDescription = "Belum ada data untuk ditampilkan.",
  emptyAction,
}: DataTableProps<T>) {
  // ===== Mode SERVER-SIDE =====
  if (url && queryKey) {
    return (
      <DataTableServer<T>
        url={url}
        queryKey={queryKey}
        params={params}
        peta={peta}
        enabled={enabled}
        pageSize={pageSize}
        columns={columns}
        emptyState={emptyState}
        emptyTitle={emptyTitle}
        emptyDescription={emptyDescription}
        emptyAction={emptyAction}
      />
    );
  }
  // ===== Mode CLIENT-SIDE (warisan) =====
  return (
    <DataTableClient<T>
      columns={columns}
      data={data ?? []}
      globalFilter={globalFilter}
      pageSize={pageSize}
      emptyState={emptyState}
      emptyTitle={emptyTitle}
      emptyDescription={emptyDescription}
      emptyAction={emptyAction}
    />
  );
}

/* =================== SERVER-SIDE =================== */

interface ServerProps<T> {
  url: string;
  queryKey: string | (string | number)[];
  params?: Record<string, string | undefined>;
  peta?: (rows: unknown[]) => T[];
  enabled: boolean;
  pageSize: number;
  columns: ColumnDef<T, unknown>[];
  emptyState?: ReactNode;
  emptyTitle: string;
  emptyDescription: string;
  emptyAction?: ReactNode;
}

function DataTableServer<T>({
  url,
  queryKey,
  params,
  peta,
  enabled,
  pageSize,
  columns: colsAsli,
  emptyState,
  emptyTitle,
  emptyDescription,
  emptyAction,
}: ServerProps<T>) {
  const [teks, setTeks] = useState("");
  const [cari, setCari] = useState(""); // hasil debounce teks
  const [pageIndex, setPageIndex] = useState(0);
  const [sorting, setSorting] = useState<SortingState>([]);
  // Debounce input pencarian 300 ms + reset ke halaman 1 saat ganti kueri
  useEffect(() => {
    const t = setTimeout(() => {
      setCari(teks.trim());
      setPageIndex(0);
    }, 300);
    return () => clearTimeout(t);
  }, [teks]);
  const qs = useMemo(() => {
    const s = new URLSearchParams();
    s.set("page", String(pageIndex + 1));
    s.set("limit", String(pageSize));
    if (cari) s.set("q", cari);
    for (const [k, v] of Object.entries(params ?? {})) {
      if (v) s.set(k, v);
    }
    return s.toString();
  }, [pageIndex, pageSize, cari, params]);
  // Kunci query termasuk params agar filter ekstra (dari/sampai/status) tidak
  // membagikan cache/halaman antar kombinasi.
  const keyExtra = useMemo(() => {
    const entri = Object.entries(params ?? {}).filter(([, v]) => v);
    entri.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return entri.map(([k, v]) => `${k}=${v ?? ""}`).join("&");
  }, [params]);
  // Filter ekstra (dari/sampai/status) berubah → kembali ke halaman 1
  useEffect(() => {
    setPageIndex(0);
  }, [keyExtra]);
  const qKeyArr = Array.isArray(queryKey) ? queryKey : [queryKey];
  type HasilSukses = ApiSukses<unknown[]> & { total?: number };
  const { data: hasil, isPending } = useQuery({
    queryKey: [...qKeyArr, "tabel", pageIndex + 1, pageSize, cari, keyExtra],
    enabled,
    queryFn: async () => {
      const json = await ambilJson<HasilSukses>(`${url}?${qs}`);
      return json;
    },
  });
  // Nomor urut: hitungan kode lintas halaman — (halaman-1)*limit + i + 1
  const nomorColumn = useMemo<ColumnDef<T, unknown>>(
    () => ({
      id: "no",
      header: "#",
      enableSorting: false,
      cell: (ctx) => (pageSize > 0 ? pageIndex * pageSize + ctx.row.index + 1 : ctx.row.index + 1),
    }),
    [pageIndex, pageSize]
  );
  const rowsData = useMemo<T[]>(() => {
    const raw = hasil?.data ?? [];
    return peta ? peta(raw) : (raw as T[]);
  }, [hasil, peta]);
  const total = hasil?.total ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const columns = useMemo(() => [nomorColumn, ...colsAsli], [nomorColumn, colsAsli]);
  const table = useReactTable({
    data: rowsData,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    manualPagination: true,
    manualFiltering: true,
    pageCount,
  });
  const rows = table.getRowModel().rows;
  const mulai = total === 0 ? 0 : pageIndex * pageSize + 1;
  const akhir = Math.min((pageIndex + 1) * pageSize, total);
  if (isPending) {
    return (
      <div className="space-y-3">
        <div className="h-9 w-64 animate-pulse rounded-xl bg-surface-muted dark:bg-white/10" />
        <div className="h-10 animate-pulse rounded-2xl bg-surface-muted dark:bg-white/10" />
        <div className="h-40 animate-pulse rounded-2xl bg-surface-muted dark:bg-white/10" />
      </div>
    );
  }
  if (rowsData.length === 0) {
    return (
      emptyState ?? <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
    );
  }
  return (
    <div className="w-full">
      {/* Toolbar: info jumlah + pencarian */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-soft dark:text-ink-faint">
          Menampilkan <span className="font-semibold text-ink dark:text-slate-200">{mulai}</span>–
          <span className="font-semibold text-ink dark:text-slate-200">{akhir}</span> dari{" "}
          <span className="font-semibold text-ink dark:text-slate-200">{total}</span> data
        </p>
        <div className="relative w-full sm:w-auto sm:max-w-[16rem]">
          <i
            className="fa-solid fa-magnifying-glass pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-ink-faint"
            aria-hidden="true"
          />
          <input
            type="search"
            value={teks}
            onChange={(e) => setTeks(e.target.value)}
            placeholder="Cari data…"
            aria-label="Cari data"
            className="w-full rounded-[14px] border border-line bg-surface py-2 pl-9 pr-3 text-sm text-ink shadow-soft outline-none transition placeholder:text-ink-faint focus:border-pv-ink focus:ring-2 focus:ring-pv-lime/70 dark:border-line-dark dark:bg-surface-dark dark:text-slate-200 dark:focus:border-pv-lime"
          />
        </div>
      </div>
      <MobileListView rows={rows} />
      <div className="hidden overflow-x-auto rounded-3xl border border-line bg-surface shadow-soft dark:border-line-dark dark:bg-surface-dark lg:block">
        <table className="w-full min-w-[640px] text-left text-sm text-ink dark:text-slate-200">
          <thead>
            <tr className="border-b border-line bg-pv-mist/60 dark:border-line-dark dark:bg-white/[0.03]">
              {table.getHeaderGroups()[0]?.headers.map((header) => {
                const sortable = header.column.getCanSort();
                return (
                  <th
                    key={header.id}
                    className={`px-5 py-3.5 font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-soft dark:text-ink-faint ${
                      sortable ? "cursor-pointer select-none" : ""
                    }`}
                    onClick={sortable ? header.column.getToggleSortingHandler() : undefined}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {flexRender(header.column.columnDef.header, header.getContext())}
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
                className="border-b border-line/70 transition-colors last:border-b-0 hover:bg-pv-lime/15 dark:border-line-dark/70 dark:hover:bg-pv-lime/[0.06]"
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
      {/* Paginasi server mengikuti total */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-ink-soft dark:text-ink-faint">
        <span>
          Hal. {pageIndex + 1} / {pageCount}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
            disabled={pageIndex === 0}
            aria-label="Halaman sebelumnya"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[10px] border border-line bg-surface text-ink-soft transition hover:border-pv-ink/40 hover:bg-pv-lime hover:text-pv-ink disabled:cursor-not-allowed disabled:opacity-40 dark:border-line-dark dark:bg-surface-dark dark:text-slate-300 dark:hover:bg-pv-lime dark:hover:text-pv-ink"
          >
            <i className="fa-solid fa-chevron-left" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setPageIndex((p) => Math.min(pageCount - 1, p + 1))}
            disabled={pageIndex >= pageCount - 1}
            aria-label="Halaman berikutnya"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[10px] border border-line bg-surface text-ink-soft transition hover:border-pv-ink/40 hover:bg-pv-lime hover:text-pv-ink disabled:cursor-not-allowed disabled:opacity-40 dark:border-line-dark dark:bg-surface-dark dark:text-slate-300 dark:hover:bg-pv-lime dark:hover:text-pv-ink"
          >
            <i className="fa-solid fa-chevron-right" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* =================== LISTVIEW MOBILE =================== */

function MobileListView<T>({ rows }: { rows: Row<T>[] }) {
  return (
    <ul className="space-y-3 lg:hidden">
      {rows.map((row) => {
        const cells = row.getVisibleCells();
        const media = cells.filter(
          (cell) =>
            cell.column.id !== "no" && cell.column.id !== "aksi" && cell.column.columnDef.header === ""
        );
        const fields = cells.filter(
          (cell) =>
            cell.column.id !== "no" && cell.column.id !== "aksi" && cell.column.columnDef.header !== ""
        );
        const actions = cells.filter((cell) => cell.column.id === "aksi");
        return (
          <li
            key={row.id}
            className="rounded-2xl border border-line bg-surface p-4 shadow-soft dark:border-line-dark dark:bg-surface-dark"
          >
            <div className="flex items-start gap-3">
              {media.map((cell) => (
                <div key={cell.id} className="shrink-0">
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </div>
              ))}
              <dl className="grid min-w-0 flex-1 grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
                {fields.map((cell) => (
                  <div key={cell.id} className="min-w-0">
                    <dt className="font-heading text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-faint dark:text-ink-soft">
                      {typeof cell.column.columnDef.header === "string"
                        ? cell.column.columnDef.header
                        : ""}
                    </dt>
                    <dd className="mt-0.5 break-words text-sm text-ink dark:text-slate-200">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            {actions.length > 0 && (
              <div className="mt-3 flex flex-wrap justify-end gap-2 border-t border-line/70 pt-3 dark:border-line-dark/70">
                {actions.map((cell) => (
                  <div key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</div>
                ))}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/* =================== CLIENT-SIDE (warisan) =================== */

interface ClientProps<T> {
  columns: ColumnDef<T, unknown>[];
  data: T[];
  globalFilter: string;
  pageSize: number;
  emptyState?: ReactNode;
  emptyTitle: string;
  emptyDescription: string;
  emptyAction?: ReactNode;
}

function DataTableClient<T>({
  columns,
  data,
  globalFilter,
  pageSize,
  emptyState,
  emptyTitle,
  emptyDescription,
  emptyAction,
}: ClientProps<T>) {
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
        {emptyState ?? <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />}
      </>
    );
  }
  const filteredRows = table.getFilteredRowModel().rows.length;
  return (
    <div className="w-full">
      <MobileListView rows={rows} />
      <div className="hidden overflow-x-auto rounded-3xl border border-line bg-surface shadow-soft dark:border-line-dark dark:bg-surface-dark lg:block">
        <table className="w-full min-w-[640px] text-left text-sm text-ink dark:text-slate-200">
          <thead>
            <tr className="border-b border-line bg-pv-mist/60 dark:border-line-dark dark:bg-white/[0.03]">
              {table.getHeaderGroups()[0]?.headers.map((header) => {
                const sortable = header.column.getCanSort();
                return (
                  <th
                    key={header.id}
                    className={`px-5 py-3.5 font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-soft dark:text-ink-faint ${
                      sortable ? "cursor-pointer select-none" : ""
                    }`}
                    onClick={sortable ? header.column.getToggleSortingHandler() : undefined}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {flexRender(header.column.columnDef.header, header.getContext())}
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
                className="border-b border-line/70 transition-colors last:border-b-0 hover:bg-pv-lime/15 dark:border-line-dark/70 dark:hover:bg-pv-lime/[0.06]"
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
        <div className="mt-4 flex items-center justify-between text-xs text-ink-soft dark:text-ink-faint">
          <span>
            Menampilkan {rows.length} dari {filteredRows} data
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              aria-label="Halaman sebelumnya"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[10px] border border-line bg-surface text-ink-soft transition hover:border-pv-ink/40 hover:bg-pv-lime hover:text-pv-ink disabled:cursor-not-allowed disabled:opacity-40 dark:border-line-dark dark:bg-surface-dark dark:text-slate-300 dark:hover:bg-pv-lime dark:hover:text-pv-ink"
            >
              <i className="fa-solid fa-chevron-left" aria-hidden="true" />
            </button>
            <span>
              Hal. {table.getState().pagination.pageIndex + 1} / {table.getPageCount()}
            </span>
            <button
              type="button"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              aria-label="Halaman berikutnya"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[10px] border border-line bg-surface text-ink-soft transition hover:border-pv-ink/40 hover:bg-pv-lime hover:text-pv-ink disabled:cursor-not-allowed disabled:opacity-40 dark:border-line-dark dark:bg-surface-dark dark:text-slate-300 dark:hover:bg-pv-lime dark:hover:text-pv-ink"
            >
              <i className="fa-solid fa-chevron-right" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
