import type { ReactNode } from "react";

interface SkeletonProps {
  className?: string;
}

/** Skeleton dasar reusable — dipakai selama fetch data. */
export function Skeleton({ className = "" }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-lg bg-surface-muted dark:bg-white/10 ${className}`}
    />
  );
}

/** Skeleton baris tabel: rows x cols. */
export function SkeletonTable({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="w-full overflow-hidden rounded-2xl border border-line bg-surface shadow-soft dark:border-line-dark dark:bg-surface-dark">
      <div className="flex gap-4 border-b border-line px-6 py-4 dark:border-line-dark">
        {Array.from({ length: cols }).map((_, i) => (
          <Skeleton key={i} className="h-4 flex-1" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div
          key={r}
          className="flex items-center gap-4 border-b border-line/70 px-6 py-4 last:border-b-0 dark:border-line-dark/70"
        >
          {Array.from({ length: cols }).map((_, c) => (
            <Skeleton
              key={c}
              className={`flex-1 ${c === 0 ? "h-9 max-w-24" : "h-4"} ${c === cols - 1 ? "max-w-20" : ""}`}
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
      className={`rounded-3xl border border-line bg-surface p-6 shadow-soft dark:border-line-dark dark:bg-surface-dark ${className}`}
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
      className={`rounded-3xl border border-line bg-surface p-6 shadow-soft dark:border-line-dark dark:bg-surface-dark ${className}`}
    >
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-9 w-9 rounded-xl" />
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

/** State kosong — tabel tidak dirender bila data kosong, tampilkan ini. */
export function EmptyState({
  title = "Data belum ada",
  description,
  icon = "fa-solid fa-inbox",
  action,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={`animate__animated animate__fadeIn flex flex-col items-center justify-center rounded-3xl border border-dashed border-line-strong bg-surface-muted px-6 py-14 text-center dark:border-line-dark dark:bg-white/[0.03] ${className}`}
    >
      <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-pv-lime text-pv-ink dark:bg-pv-lime/15 dark:text-pv-lime">
        <i className={`${icon} text-xl`} aria-hidden="true" />
      </span>
      <p className="font-heading text-base font-semibold text-ink dark:text-slate-100">
        {title}
        {description && (
          <span className="mt-1 block text-sm font-normal text-ink-soft dark:text-ink-faint">
            {description}
          </span>
        )}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
