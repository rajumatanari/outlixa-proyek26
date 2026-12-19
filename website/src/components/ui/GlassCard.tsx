import type { ReactNode } from "react";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}

/**
 * Permukaan kartu dasar STRONEX.
 * Nama ekspor dipertahankan (`GlassCard`) agar seluruh modul lama tetap
 * kompatibel, tetapi tampilan kini memakai permukaan solid, border halus,
 * dan bayangan lembut — bukan lagi glassmorphism tembus pandang.
 */
export default function GlassCard({ children, className = "", hover = false }: GlassCardProps) {
  return (
    <div
      className={`rounded-3xl border border-line bg-surface shadow-soft dark:border-line-dark dark:bg-surface-dark ${
        hover
          ? "transition-all duration-300 hover:-translate-y-1 hover:border-pv-ink/40 hover:shadow-card dark:hover:border-pv-lime/50"
          : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}
