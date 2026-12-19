"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";

/** Toggle terang/gelap STRONEX — dipakai di landing, POS, dan platform. */
export default function ThemeToggle({ className = "" }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) {
    return <span aria-hidden="true" className={`inline-flex h-10 w-10 rounded-xl ${className}`} />;
  }
  const gelap = resolvedTheme === "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme(gelap ? "light" : "dark")}
      aria-label={gelap ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
      title={gelap ? "Mode terang" : "Mode gelap"}
      className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-[14px] border border-line bg-surface text-ink-soft shadow-soft transition-all duration-200 hover:border-pv-ink/40 hover:bg-pv-lime hover:text-pv-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 dark:border-line-dark dark:bg-surface-dark dark:text-pv-lime dark:hover:bg-pv-lime dark:hover:text-pv-ink ${className}`}
    >
      <i className={gelap ? "fa-solid fa-sun" : "fa-solid fa-moon"} aria-hidden="true" />
    </button>
  );
}
