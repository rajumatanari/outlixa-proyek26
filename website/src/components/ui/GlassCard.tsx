import type { ReactNode } from "react";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}

/** Kartu glassmorphism dasar (design-system MASTER.md). */
export default function GlassCard({
  children,
  className = "",
  hover = false,
}: GlassCardProps) {
  return (
    <div
      className={`rounded-2xl border border-white/20 bg-white/60 shadow-lg backdrop-blur-xl dark:border-white/10 dark:bg-white/5 ${
        hover
          ? "transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/70 hover:shadow-xl dark:hover:bg-white/10"
          : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}
