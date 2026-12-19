"use client";

import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";

interface GlassModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
}

const SIZES: Record<NonNullable<GlassModalProps["size"]>, string> = {
  sm: "max-w-md",
  md: "max-w-xl",
  lg: "max-w-3xl",
  xl: "max-w-5xl",
};

/** Modal STRONEX: portal, fokus terkunci secara visual, dan transisi masuk halus. */
export default function GlassModal({
  open,
  onClose,
  title,
  description,
  children,
  size = "md",
}: GlassModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const sebelumnya = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = sebelumnya;
    };
  }, [open, onClose]);
  if (!open || typeof document === "undefined") return null;
  return createPortal(
    <div
      className="animate__animated animate__fadeIn fixed inset-0 z-[100] flex items-center justify-center bg-[#191a23]/55 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={title ?? "Dialog"}
    >
      <div
        data-lenis-prevent
        className={`animate__animated animate__fadeInUp animate__faster w-full ${SIZES[size]} max-h-[90vh] overflow-y-auto rounded-[28px] border border-line bg-surface shadow-lift dark:border-line-dark dark:bg-surface-dark`}
      >
        {(title || description) && (
          <div className="flex items-start justify-between gap-4 border-b border-line bg-pv-mist/50 px-6 py-4 dark:border-line-dark dark:bg-surface-muted/30">
            <div className="min-w-0">
              {title && (
                <h3 className="font-heading text-lg font-semibold text-ink dark:text-white">{title}</h3>
              )}
              {description && <p className="mt-1 text-sm text-ink-soft dark:text-ink-faint">{description}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup dialog"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[12px] text-ink-soft transition-colors hover:bg-pv-lime/40 hover:text-ink dark:text-ink-faint dark:hover:bg-surface-muted/40 dark:hover:text-white"
            >
              <i className="fa-solid fa-xmark" aria-hidden="true" />
            </button>
          </div>
        )}
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>,
    document.body
  );
}
