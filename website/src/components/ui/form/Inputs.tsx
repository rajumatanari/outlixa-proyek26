import { useId, useState } from "react";
import type { InputHTMLAttributes, SelectHTMLAttributes } from "react";

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function TextInput({ label, error, id, className = "", ...rest }: TextInputProps) {
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 block text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          {label}
        </label>
      )}
      <input
        id={id}
        className={`w-full rounded-xl border bg-white/70 px-4 py-2.5 text-sm text-slate-800 backdrop-blur-xl transition-colors placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/30 dark:bg-white/5 dark:text-slate-100 dark:placeholder:text-slate-500 ${
          error
            ? "border-destructive focus:border-destructive"
            : "border-slate-300/70 focus:border-primary dark:border-white/15"
        } ${className}`}
        {...rest}
      />
      {error && (
        <p className="mt-1 text-xs font-medium text-destructive" role="alert">
          <i className="fa-solid fa-circle-exclamation mr-1" aria-hidden="true" />
          {error}
        </p>
      )}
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
      {label && (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          {label}
        </label>
      )}
      <div className="relative">
        <input
          id={inputId}
          type={show ? "text" : "password"}
          className={`w-full rounded-xl border bg-white/70 px-4 py-2.5 pr-11 text-sm text-slate-800 backdrop-blur-xl transition-colors placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/30 dark:bg-white/5 dark:text-slate-100 dark:placeholder:text-slate-500 ${
            error
              ? "border-destructive focus:border-destructive"
              : "border-slate-300/70 focus:border-primary dark:border-white/15"
          } ${className}`}
          {...rest}
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          aria-label={show ? "Sembunyikan password" : "Intip password"}
          title={show ? "Sembunyikan password" : "Intip password"}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-slate-400 transition-colors hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 dark:text-slate-500 dark:hover:text-slate-300"
        >
          <i
            className={`fa-solid ${show ? "fa-eye-slash" : "fa-eye"} text-sm`}
            aria-hidden="true"
          />
        </button>
      </div>
      {error && (
        <p className="mt-1 text-xs font-medium text-destructive" role="alert">
          <i className="fa-solid fa-circle-exclamation mr-1" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}

interface SelectInputProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
}

export function SelectInput({
  label,
  error,
  id,
  options,
  className = "",
  ...rest
}: SelectInputProps) {
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 block text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          {label}
        </label>
      )}
      <div className="relative">
        <select
          id={id}
          className={`w-full cursor-pointer appearance-none rounded-xl border bg-white/70 px-4 py-2.5 pr-10 text-sm text-slate-800 backdrop-blur-xl transition-colors focus:outline-none focus:ring-2 focus:ring-primary/30 dark:bg-white/5 dark:text-slate-100 ${
            error
              ? "border-destructive focus:border-destructive"
              : "border-slate-300/70 focus:border-primary dark:border-white/15"
          } ${className}`}
          {...rest}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <i
          className="fa-solid fa-chevron-down pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400"
          aria-hidden="true"
        />
      </div>
      {error && (
        <p className="mt-1 text-xs font-medium text-destructive" role="alert">
          <i className="fa-solid fa-circle-exclamation mr-1" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}
