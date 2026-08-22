"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";

/** Toggle terang/gelap — wajib di landing, POS & platform (plan.md §4 Tema). */
export default function ThemeToggle({ className = "" }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <span
        aria-hidden="true"
        className={`inline-flex h-10 w-10 rounded-xl ${className}`}
      />
    );
  }

  const gelap = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(gelap ? "light" : "dark")}
      aria-label={gelap ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
      title={gelap ? "Mode terang" : "Mode gelap"}
      className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-white/20 bg-white/50 text-slate-600 backdrop-blur-xl transition-all duration-200 hover:bg-white/70 hover:text-primary dark:border-white/10 dark:bg-white/5 dark:text-amber-300 dark:hover:bg-white/10 ${className}`}
    >
      <i
        className={gelap ? "fa-solid fa-sun" : "fa-solid fa-moon"}
        aria-hidden="true"
      />
    </button>
  );
}
