import type { ReactNode } from "react";

interface SkeletonProps {
  className?: string;
}

/** Skeleton dasar reusable — wajib dipakai saat fetch (plan.md DoD #2). */
export function Skeleton({ className = "" }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-lg bg-slate-200/80 dark:bg-white/10 ${className}`}
    />
  );
}

/** Skeleton baris tabel: rows x cols. */
export function SkeletonTable({
  rows = 5,
  cols = 4,
}: {
  rows?: number;
  cols?: number;
}) {
  return (
    <div className="w-full overflow-hidden rounded-2xl border border-white/20 bg-white/60 backdrop-blur-xl dark:border-white/10 dark:bg-white/5">
      <div className="flex gap-4 border-b border-black/5 px-6 py-4 dark:border-white/10">
        {Array.from({ length: cols }).map((_, i) => (
          <Skeleton key={i} className="h-4 flex-1" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div
          key={r}
          className="flex items-center gap-4 border-b border-black/5 px-6 py-4 last:border-b-0 dark:border-white/5"
        >
          {Array.from({ length: cols }).map((_, c) => (
            <Skeleton
              key={c}
              className={`flex-1 ${c === 0 ? "h-9 max-w-24" : "h-4"} ${
                c === cols - 1 ? "max-w-20" : ""
              }`}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

/** Skeleton kartu generik. */
export function SkeletonCard({ className = "" }: SkeletonProps) {
  return (
    <div
      className={`rounded-2xl border border-white/20 bg-white/60 p-6 backdrop-blur-xl dark:border-white/10 dark:bg-white/5 ${className}`}
    >
      <Skeleton className="mb-4 h-10 w-10 rounded-xl" />
      <Skeleton className="mb-2 h-4 w-1/3" />
      <Skeleton className="h-6 w-1/2" />
    </div>
  );
}

/** Skeleton kartu statistik dashboard (angka besar + label). */
export function SkeletonStat({ className = "" }: SkeletonProps) {
  return (
    <div
      className={`rounded-2xl border border-white/20 bg-white/60 p-6 backdrop-blur-xl dark:border-white/10 dark:bg-white/5 ${className}`}
    >
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-8 rounded-lg" />
      </div>
      <Skeleton className="mt-3 h-8 w-36" />
      <Skeleton className="mt-2 h-3 w-28" />
    </div>
  );
}

export interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: string;
  action?: ReactNode;
  className?: string;
}

/** State kosong — tabel TIDAK dirender bila data kosong, tampilkan ini. */
export function EmptyState({
  title = "Data belum ada",
  description,
  icon = "fa-solid fa-inbox",
  action,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={`animate__animated animate__fadeIn flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/40 px-6 py-14 text-center backdrop-blur-xl dark:border-white/15 dark:bg-white/5 ${className}`}
    >
      <i
        className={`${icon} mb-4 text-4xl text-slate-400 dark:text-slate-500`}
        aria-hidden="true"
      />
      <p className="font-heading text-base font-semibold text-slate-700 dark:text-slate-200">
        {title}
        {description && (
          <span className="block text-sm font-normal text-slate-500 dark:text-slate-400">
            {description}
          </span>
        )}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
