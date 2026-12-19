import { useId, useState } from "react";
import type { InputHTMLAttributes, SelectHTMLAttributes } from "react";
import { formatRupiah, parseRupiahInput } from "@/lib/format";

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const BASE_INPUT =
  "w-full rounded-[14px] border bg-surface px-4 py-2.5 text-sm text-ink shadow-soft transition-colors placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-pv-lime/70 dark:bg-surface-dark dark:text-slate-100 dark:placeholder:text-ink-soft";

function borderClass(error?: string) {
  return error
    ? "border-danger focus:border-danger focus:ring-danger/20"
    : "border-line focus:border-pv-ink dark:border-line-dark dark:focus:border-pv-lime";
}

function Label({ htmlFor, children }: { htmlFor?: string; children: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-ink-soft dark:text-slate-300">
      {children}
    </label>
  );
}

function ErrorText({ error }: { error?: string }) {
  if (!error) return null;
  return (
    <p className="mt-1 text-xs font-medium text-danger" role="alert">
      <i className="fa-solid fa-circle-exclamation mr-1" aria-hidden="true" />
      {error}
    </p>
  );
}

export function TextInput({ label, error, id, className = "", ...rest }: TextInputProps) {
  return (
    <div className="w-full">
      {label && <Label htmlFor={id}>{label}</Label>}
      <input
        id={id}
        className={`${BASE_INPUT} ${borderClass(error)} ${className}`}
        aria-invalid={error ? true : undefined}
        {...rest}
      />
      <ErrorText error={error} />
    </div>
  );
}

interface RupiahInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "onChange"> {
  label?: string;
  error?: string;
  value: number | null | undefined;
  onChange: (nilai: number) => void;
  wrapperClassName?: string;
}

/** Input uang reusable — tampil terformat rupiah (mis. Rp 60.000), nilai tetap number. */
export function RupiahInput({
  label,
  error,
  id,
  value,
  onChange,
  className = "",
  wrapperClassName = "w-full",
  ...rest
}: RupiahInputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const angka =
    typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.trunc(value)) : 0;
  return (
    <div className={wrapperClassName}>
      {label && <Label htmlFor={inputId}>{label}</Label>}
      <input
        id={inputId}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder="Rp 0"
        value={angka > 0 ? formatRupiah(angka) : ""}
        onChange={(e) => onChange(parseRupiahInput(e.target.value))}
        onFocus={(e) => e.currentTarget.select()}
        className={`${BASE_INPUT} ${borderClass(error)} ${className}`}
        aria-invalid={error ? true : undefined}
        {...rest}
      />
      <ErrorText error={error} />
    </div>
  );
}

interface PasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
  error?: string;
}

export function PasswordInput({ label, error, id, className = "", ...rest }: PasswordInputProps) {
  const [show, setShow] = useState(false);
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <div className="w-full">
      {label && <Label htmlFor={inputId}>{label}</Label>}
      <div className="relative">
        <input
          id={inputId}
          type={show ? "text" : "password"}
          className={`${BASE_INPUT} pr-11 ${borderClass(error)} ${className}`}
          aria-invalid={error ? true : undefined}
          {...rest}
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          aria-label={show ? "Sembunyikan password" : "Tampilkan password"}
          title={show ? "Sembunyikan password" : "Tampilkan password"}
          className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-ink-faint transition-colors hover:bg-pv-mist hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pv-lime/60 dark:hover:bg-surface-muted/10 dark:hover:text-slate-300"
        >
          <i className={`fa-solid ${show ? "fa-eye-slash" : "fa-eye"} text-sm`} aria-hidden="true" />
        </button>
      </div>
      <ErrorText error={error} />
    </div>
  );
}

/**
 * Normalisasi nomor telepon Indonesia ke format lokal berawalan 0.
 * Semua pemisah (+ spasi, strip, kurung, titik) dibuang; awalan +62/62
 * diubah menjadi 0, nomor tanpa awalan diberi 0.
 * Contoh: "+62 823-8694-4596" → "082386944596".
 */
export function normalisasiNomorTelepon(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("62")) return `0${digits.slice(2)}`;
  if (digits.startsWith("0")) return digits;
  // Biarkan "6" berdiri sendiri agar pengguna bisa mengetik awalan "62".
  if (digits === "6") return digits;
  return `0${digits}`;
}

interface PhoneInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "onChange"> {
  label?: string;
  error?: string;
  value?: string;
  onChange?: (value: string) => void;
}

/** Input nomor telepon reusable — otomatis menggabung digit & menormalkan awalan 0. */
export function PhoneInput({
  label,
  error,
  id,
  className = "",
  value = "",
  onChange,
  ...rest
}: PhoneInputProps) {
  return (
    <div className="w-full">
      {label && <Label htmlFor={id}>{label}</Label>}
      <input
        id={id}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        value={value}
        onChange={(e) => onChange?.(normalisasiNomorTelepon(e.target.value))}
        className={`${BASE_INPUT} ${borderClass(error)} ${className}`}
        aria-invalid={error ? true : undefined}
        {...rest}
      />
      <ErrorText error={error} />
    </div>
  );
}

interface SelectInputProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
}

export function SelectInput({ label, error, id, options, className = "", ...rest }: SelectInputProps) {
  return (
    <div className="w-full">
      {label && <Label htmlFor={id}>{label}</Label>}
      <div className="relative">
        <select
          id={id}
          className={`${BASE_INPUT} cursor-pointer appearance-none pr-10 ${borderClass(error)} ${className}`}
          aria-invalid={error ? true : undefined}
          {...rest}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <i
          className="fa-solid fa-chevron-down pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-ink-faint"
          aria-hidden="true"
        />
      </div>
      <ErrorText error={error} />
    </div>
  );
}
