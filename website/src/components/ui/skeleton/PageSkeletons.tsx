import { Skeleton, SkeletonStat, SkeletonTable } from "./Skeleton";

/** Kerangka judul halaman (judul + deskripsi + opsional tombol aksi). */
export function SkeletonHeader({ withAction = false }: { withAction?: boolean }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="space-y-2">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
      {withAction && <Skeleton className="h-10 w-36 rounded-[14px]" />}
    </div>
  );
}

/** Skeleton halaman daftar/tabel (master data, transaksi, billing). */
export function SkeletonListPage({
  rows = 6,
  cols = 5,
  action = true,
}: {
  rows?: number;
  cols?: number;
  action?: boolean;
}) {
  return (
    <div className="space-y-5">
      <SkeletonHeader withAction={action} />
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-4 w-52" />
        <Skeleton className="h-9 w-56 rounded-[14px]" />
      </div>
      <SkeletonTable rows={rows} cols={cols} />
    </div>
  );
}

/** Skeleton halaman dashboard (kartu statistik + panel grafik). */
export function SkeletonDashboardPage() {
  return (
    <div className="space-y-5">
      <SkeletonHeader />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonStat key={i} />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: 2 }).map((_, i) => (
          <div
            key={i}
            className="rounded-3xl border border-line bg-surface p-6 shadow-soft dark:border-line-dark dark:bg-surface-dark"
          >
            <Skeleton className="h-5 w-40" />
            <Skeleton className="mt-2 h-3 w-56" />
            <Skeleton className="mt-5 h-64 w-full rounded-2xl" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Skeleton halaman laporan (filter rentang + kartu ringkasan + panel detail). */
export function SkeletonReportPage() {
  return (
    <div className="space-y-5">
      <SkeletonHeader />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="w-full max-w-72 space-y-2">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="h-11 w-full rounded-xl" />
        </div>
        <Skeleton className="h-10 w-44 rounded-[14px]" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <SkeletonStat key={i} />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: 2 }).map((_, i) => (
          <div
            key={i}
            className="rounded-3xl border border-line bg-surface p-6 shadow-soft dark:border-line-dark dark:bg-surface-dark"
          >
            <Skeleton className="h-4 w-36" />
            <Skeleton className="mt-3 h-8 w-44" />
            <Skeleton className="mt-3 h-3 w-full" />
            <Skeleton className="mt-1.5 h-3 w-4/5" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Skeleton halaman formulir (identitas, profil, detail). */
export function SkeletonFormPage({ fields = 5 }: { fields?: number }) {
  return (
    <div className="space-y-5">
      <SkeletonHeader />
      <div className="rounded-3xl border border-line bg-surface p-6 shadow-soft dark:border-line-dark dark:bg-surface-dark">
        <div className="space-y-4">
          {Array.from({ length: fields }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-11 w-full rounded-[14px]" />
            </div>
          ))}
          <Skeleton className="h-10 w-44 rounded-[14px]" />
        </div>
      </div>
    </div>
  );
}

/** Skeleton halaman autentikasi (login, register, masuk pengelola). */
export function SkeletonAuthPage() {
  return (
    <div className="stronex-mesh flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl border border-line bg-surface p-8 shadow-soft dark:border-line-dark dark:bg-surface-dark">
        <Skeleton className="mx-auto h-12 w-12 rounded-2xl" />
        <Skeleton className="mx-auto mt-4 h-7 w-48" />
        <Skeleton className="mx-auto mt-2 h-4 w-64 max-w-full" />
        <div className="mt-7 space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-11 w-full rounded-[14px]" />
            </div>
          ))}
        </div>
        <Skeleton className="mt-6 h-11 w-full rounded-[14px]" />
        <Skeleton className="mx-auto mt-4 h-3.5 w-44" />
      </div>
    </div>
  );
}

/** Skeleton halaman publik/marketing (hero + grid kartu fitur). */
export function SkeletonPublicPage() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-10 px-4 py-16 sm:px-6">
      <div className="space-y-4">
        <Skeleton className="h-6 w-40 rounded-full" />
        <Skeleton className="h-12 w-full max-w-2xl" />
        <Skeleton className="h-12 w-3/4 max-w-xl" />
        <Skeleton className="h-4 w-full max-w-lg" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="rounded-3xl border border-line bg-surface p-6 shadow-soft dark:border-line-dark dark:bg-surface-dark"
          >
            <Skeleton className="h-12 w-12 rounded-2xl" />
            <Skeleton className="mt-4 h-5 w-2/3" />
            <Skeleton className="mt-2 h-4 w-full" />
            <Skeleton className="mt-1.5 h-4 w-4/5" />
          </div>
        ))}
      </div>
    </div>
  );
}
