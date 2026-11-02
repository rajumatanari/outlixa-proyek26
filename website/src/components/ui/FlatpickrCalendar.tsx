"use client";

import { useEffect, useRef } from "react";
import flatpickr from "flatpickr";
import { Indonesian } from "flatpickr/dist/l10n/id.js";

export type CalendarMode = "single" | "range" | "multiple" | "month";

interface FlatpickrCalendarProps {
  mode?: CalendarMode;
  value?: string | string[];
  onChange?: (value: string | string[]) => void;
  placeholder?: string;
  dateFormat?: string;
  enableTime?: boolean;
  className?: string;
  ariaLabel?: string;
}

/**
 * Kalender flatpickr reusable (plan.md §4): single/range/month,
 * locale Indonesia, format WIB-friendly.
 */
export default function FlatpickrCalendar({
  mode = "single",
  value,
  onChange,
  placeholder = "Pilih tanggal",
  dateFormat,
  enableTime = false,
  className = "",
  ariaLabel = "Pilih tanggal",
}: FlatpickrCalendarProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const fpRef = useRef<flatpickr.Instance | null>(null);

  const fmt =
    dateFormat ??
    (mode === "month"
      ? "F Y"
      : enableTime
        ? "d/m/Y H:i"
        : mode === "range"
          ? "d/m/Y s/d d/m/Y"
          : "d/m/Y");

  useEffect(() => {
    if (!inputRef.current) return;

    fpRef.current = flatpickr(inputRef.current, {
      mode: mode === "month" ? "single" : (mode as "single" | "range" | "multiple"),
      dateFormat: fmt,
      defaultDate: value as string | string[] | undefined,
      enableTime,
      time_24hr: true,
      locale: Indonesian,
      monthSelectorType: mode === "month" ? "static" : "dropdown",
      onChange: (dates, dateStr) => {
        if (!onChange) return;
        if (mode === "range") {
          const [a, b] = dateStr.split(" s/d ");
          onChange(b ? [a, b] : a ? [a] : []);
        } else {
          onChange(dateStr);
        }
      },
    });

    return () => {
      fpRef.current?.destroy();
      fpRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, fmt]);

  // Sinkron nilai dari luar (RHF reset dll)
  useEffect(() => {
    if (!fpRef.current || value === undefined) return;
    const current = fpRef.current.input.value;
    const incoming = Array.isArray(value) ? value.join(" s/d ") : (value ?? "");
    if (incoming !== current) {
      fpRef.current.setDate(incoming, false);
    }
  }, [value]);

  return (
    <div className={`relative ${className}`}>
      <input
        ref={inputRef}
        type="text"
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="w-full cursor-pointer rounded-xl border border-slate-300/70 bg-white/70 px-4 py-2.5 pr-10 text-sm text-slate-800 backdrop-blur-xl transition-colors placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 dark:border-white/15 dark:bg-white/5 dark:text-slate-100 dark:placeholder:text-slate-500"
        readOnly
      />
      <i
        className="fa-solid fa-calendar-days pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
        aria-hidden="true"
      />
    </div>
  );
}
