"use client";

import { useEffect, useRef } from "react";
import flatpickr from "flatpickr";
import { Indonesian } from "flatpickr/dist/l10n/id.js";

export type CalendarMode = "single" | "range" | "multiple" | "month";

interface FlatpickrCalendarProps {
  id?: string;
  label?: string;
  error?: string;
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
  id,
  label,
  error,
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
    dateFormat ?? (mode === "month" ? "F Y" : enableTime ? "d/m/Y H:i" : "d/m/Y");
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
      onChange: (dates, dateStr, instance) => {
        if (!onChange) return;
        if (mode === "range") {
          // flatpickr menggabungkan tiap tanggal dengan rangeSeparator locale
          // (" - ") dan memformat tiap tanggal memakai dateFormat; jangan
          // memakai separator literal di dateFormat.
          onChange(dates.map((d) => instance.formatDate(d, "d/m/Y")));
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
    const incoming = Array.isArray(value) ? value.join(" - ") : (value ?? "");
    if (incoming !== current) {
      fpRef.current.setDate(incoming, false);
    }
  }, [value]);
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 block text-sm font-medium text-ink-soft dark:text-slate-300"
        >
          {label}
        </label>
      )}
      <div className={`relative ${className}`}>
        <input
          id={id}
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          aria-label={ariaLabel}
          aria-invalid={error ? true : undefined}
          className={`w-full cursor-pointer rounded-xl border bg-surface px-4 py-2.5 pr-10 text-sm text-ink transition-colors placeholder:text-ink-faint focus:outline-none focus:ring-2 ${
            error
              ? "border-danger focus:border-danger focus:ring-danger/20"
              : "border-line focus:border-primary focus:ring-primary/30 dark:border-line-dark dark:focus:border-pv-lime"
          } dark:bg-surface-dark dark:text-slate-100 dark:placeholder:text-ink-soft`}
          readOnly
        />
        <i
          className="fa-solid fa-calendar-days pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-faint dark:text-ink-soft"
          aria-hidden="true"
        />
      </div>
      {error && (
        <p className="mt-1 text-xs font-medium text-danger" role="alert">
          <i className="fa-solid fa-circle-exclamation mr-1" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}
