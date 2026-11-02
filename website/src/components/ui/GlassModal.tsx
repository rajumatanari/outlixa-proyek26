"use client";

import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";

interface GlassModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
}

const SIZES: Record<NonNullable<GlassModalProps["size"]>, string> = {
  sm: "max-w-md",
  md: "max-w-xl",
  lg: "max-w-3xl",
  xl: "max-w-5xl",
};

/** Modal glassmorphism + animate.css (plan.md §7 komponen reusable). */
export default function GlassModal({
  open,
  onClose,
  title,
  children,
  size = "md",
}: GlassModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="animate__animated animate__fadeIn fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={title ?? "Dialog"}
    >
      <div
        className={`animate__animated animate__fadeInUp animate__faster w-full ${SIZES[size]} max-h-[90vh] overflow-y-auto rounded-2xl border border-white/25 bg-white/80 shadow-2xl backdrop-blur-2xl dark:border-white/10 dark:bg-slate-900/85`}
      >
        {title && (
          <div className="flex items-center justify-between border-b border-black/5 px-6 py-4 dark:border-white/10">
            <h3 className="font-heading text-lg font-semibold text-slate-800 dark:text-slate-100">
              {title}
            </h3>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup dialog"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-black/5 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <i className="fa-solid fa-xmark" aria-hidden="true" />
            </button>
          </div>
        )}
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
