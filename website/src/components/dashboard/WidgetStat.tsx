import GlassCard from "@/components/ui/GlassCard";

interface WidgetStatProps {
  icon?: string;
  label: string;
  nilai: string;
  sub?: string;
  warna?: string;
  /** Nomor urut untuk delay animasi berjenjang. */
  urutan?: number;
}

/** Kartu statistik ringkas: label, nilai besar, dan catatan opsional. */
export default function WidgetStat({ label, nilai, sub }: WidgetStatProps) {
  return (
    <GlassCard className="h-full" hover>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-soft dark:text-ink-faint">{label}</p>
          <span className="h-2.5 w-2.5 rounded-full bg-pv-lime" aria-hidden="true" />
        </div>
        <p className="mt-2 font-heading text-2xl font-semibold leading-tight tracking-tight tabular-nums text-ink dark:text-white">
          {nilai}
        </p>
        {sub && <p className="mt-1 text-xs text-ink-soft dark:text-ink-faint">{sub}</p>}
      </div>
    </GlassCard>
  );
}
