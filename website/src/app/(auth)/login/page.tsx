"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginInput } from "@/lib/validators/auth";
import { TextInput, PasswordInput } from "@/components/ui/form/Inputs";
import { toastError, toastSuccess } from "@/components/ui/swal";
import LoginShell from "@/components/auth/LoginShell";

/** Hormati ?redirect= dari proxy, tetapi hanya untuk path internal /pos & /billing. */
function tujuanSetelahLogin(bawaan: string): string {
  if (typeof window === "undefined") return bawaan;
  const target = new URLSearchParams(window.location.search).get("redirect");
  if (!target) return bawaan;
  try {
    const url = new URL(target, window.location.origin);
    if (url.origin !== window.location.origin) return bawaan;
    if (!url.pathname.startsWith("/pos") && !url.pathname.startsWith("/billing")) return bawaan;
    return url.pathname + url.search + url.hash;
  } catch {
    return bawaan;
  }
}

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginInput) => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        toastError(json.pesan ?? "Login gagal");
        return;
      }
      const bawaan = typeof json.redirect === "string" ? json.redirect : "/pos/dashboard";
      toastSuccess("Login berhasil. Membuka dashboard…");
      router.push(tujuanSetelahLogin(bawaan));
      router.refresh();
    } catch {
      toastError("Tidak dapat terhubung ke server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <LoginShell
      title="Selamat datang kembali"
      subtitle="Masuk untuk mengelola toko dan transaksi bisnismu."
      carousel
      footer={
        <>
          Belum punya toko?{" "}
          <Link
            href="/register"
            className="font-semibold text-ink underline decoration-pv-lime decoration-[3px] underline-offset-4 transition-colors hover:text-ink/70 dark:text-pv-lime dark:hover:text-pv-lime/80"
          >
            Daftar gratis
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate aria-busy={loading}>
        <TextInput
          id="email"
          label="Email"
          type="email"
          placeholder="nama@toko.com"
          autoComplete="email"
          autoFocus
          error={errors.email?.message}
          {...register("email")}
        />
        <PasswordInput
          id="password"
          label="Password"
          placeholder="••••••••"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password")}
        />
        <div className="flex justify-end">
          <Link
            href="/kontak"
            className="text-xs font-medium text-ink-soft underline-offset-4 transition-colors hover:text-ink hover:underline dark:text-slate-400 dark:hover:text-white"
          >
            Butuh bantuan?
          </Link>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="login-submit flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pv-ink/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:focus-visible:ring-pv-lime/60"
        >
          {loading ? (
            <>
              <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />
              Memproses…
            </>
          ) : (
            "Masuk"
          )}
        </button>
      </form>
    </LoginShell>
  );
}
