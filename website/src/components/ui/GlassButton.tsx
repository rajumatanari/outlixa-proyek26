import type { ButtonHTMLAttributes, ReactNode } from "react";

type Varian = "primary" | "ghost" | "danger" | "success";

interface GlassButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  varian?: Varian;
  ikon?: string;
  children: ReactNode;
}

const VARIAN: Record<Varian, string> = {
  primary:
    "bg-primary text-white shadow-lg shadow-primary/30 hover:bg-primary-dark",
  ghost:
    "border border-white/25 bg-white/50 text-slate-700 backdrop-blur-xl hover:bg-white/70 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10",
  danger:
    "bg-destructive text-white shadow-lg shadow-red-500/30 hover:bg-red-700",
  success:
    "bg-accent text-white shadow-lg shadow-emerald-500/30 hover:bg-accent-dark",
};

/** Tombol glassmorphism reusable — dipakai di semua modul. */
export default function GlassButton({
  varian = "primary",
  ikon,
  children,
  className = "",
  ...rest
}: GlassButtonProps) {
  return (
    <button
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-60 ${VARIAN[varian]} ${className}`}
      {...rest}
    >
      {ikon && <i className={ikon} aria-hidden="true" />}
      {children}
    </button>
  );
}
