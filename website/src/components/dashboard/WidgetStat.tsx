import GlassCard from "@/components/ui/GlassCard";

interface WidgetStatProps {
  icon: string;
  label: string;
  nilai: string;
  sub?: string;
  warna?: string;
  /** Nomor urut untuk delay animasi berjenjang (animate.css) */
  urutan?: number;
}

/** Widget statistik ringan dengan animasi masuk animate.css. */
export default function WidgetStat({
  icon,
  label,
  nilai,
  sub,
  warna = "text-primary",
  urutan = 0,
}: WidgetStatProps) {
  return (
    <GlassCard
      hover
      className={`animate__animated animate__fadeInUp animate__faster`}
    >
      <div style={{ animationDelay: `${urutan * 90}ms` }} className="p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {label}
          </span>
          <i className={`${icon} ${warna}`} aria-hidden="true" />
        </div>
        <p className="mt-2.5 font-heading text-xl font-bold">{nilai}</p>
        {sub && (
          <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">{sub}</p>
        )}
      </div>
    </GlassCard>
  );
}
