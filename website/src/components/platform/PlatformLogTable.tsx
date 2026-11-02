"use client";

import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import DataTable from "@/components/ui/DataTable";

interface LogRow {
  id: number;
  idToko: number | null;
  actor: string;
  aksi: string;
  detail: Record<string, unknown> | null;
  createdAt: string | null;
}

function PlatformLogTable() {
  const columns: ColumnDef<LogRow, unknown>[] = useMemo(
    () => [
      {
        accessorKey: "createdAt",
        header: "Waktu",
        cell: (c) => (
          <span className="whitespace-nowrap font-data text-xs">
            {c.getValue<string>() ? new Date(c.getValue<string>()).toLocaleString("id-ID") : "-"}
          </span>
        ),
      },
      { accessorKey: "actor", header: "Aktor" },
      {
        accessorKey: "aksi",
        header: "Aksi",
        cell: (c) => (
          <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
            {c.getValue<string>()}
          </span>
        ),
      },
      {
        accessorKey: "detail",
        header: "Detail",
        cell: (c) => {
          const d = c.getValue<Record<string, unknown> | null>();
          return (
            <span className="block max-w-72 truncate font-data text-xs text-slate-500 dark:text-slate-400">
              {d ? JSON.stringify(d) : "-"}
            </span>
          );
        },
      },
    ],
    [],
  );

  return (
    <DataTable
      url="/api/platform/log"
      queryKey="log"
      columns={columns}
      pageSize={10}
      emptyTitle="Belum ada aktivitas"
    />
  );
}

export { PlatformLogTable };
