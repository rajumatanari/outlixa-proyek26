"use client";

import { useCallback, useEffect, useState } from "react";
import GlassCard from "@/components/ui/GlassCard";
import { EmptyState, SkeletonTable } from "@/components/ui/skeleton/Skeleton";
import { toastError } from "@/components/ui/swal";

interface LogRow {
  id: number;
  idToko: number | null;
  actor: string;
  aksi: string;
  detail: Record<string, unknown> | null;
  createdAt: string | null;
}

function PlatformLogTable() {
  const [data, setData] = useState<LogRow[] | null>(null);

  const muat = useCallback(async () => {
    try {
      const res = await fetch("/api/platform/log");
      const json = await res.json();
      if (json.ok) setData(json.data);
      else toastError("Gagal memuat log");
    } catch {
      toastError("Tidak dapat terhubung ke server");
    }
  }, []);

  useEffect(() => {
    void muat();
  }, [muat]);

  if (data === null) return <SkeletonTable rows={8} cols={4} />;
  if (data.length === 0)
    return <EmptyState icon="fa-solid fa-clipboard-list" title="Belum ada aktivitas" />;

  return (
    <GlassCard className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr className="border-b border-black/5 text-xs uppercase text-slate-500 dark:border-white/10 dark:text-slate-400">
            <th className="px-4 py-3 font-heading">Waktu</th>
            <th className="px-4 py-3 font-heading">Aktor</th>
            <th className="px-4 py-3 font-heading">Aksi</th>
            <th className="px-4 py-3 font-heading">Detail</th>
          </tr>
        </thead>
        <tbody>
          {data.map((l) => (
            <tr key={l.id} className="border-b border-black/5 last:border-b-0 dark:border-white/5">
              <td className="whitespace-nowrap px-4 py-2.5 font-data text-xs">
                {l.createdAt ? new Date(l.createdAt).toLocaleString("id-ID") : "-"}
              </td>
              <td className="px-4 py-2.5">{l.actor}</td>
              <td className="px-4 py-2.5">
                <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                  {l.aksi}
                </span>
              </td>
              <td className="max-w-72 truncate px-4 py-2.5 font-data text-xs text-slate-500 dark:text-slate-400">
                {l.detail ? JSON.stringify(l.detail) : "-"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </GlassCard>
  );
}

export { PlatformLogTable };
