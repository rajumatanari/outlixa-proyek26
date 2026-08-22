"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginInput } from "@/lib/validators/auth";
import { TextInput } from "@/components/ui/form/Inputs";
import { toastError } from "@/components/ui/swal";
import ThemeToggle from "@/components/ui/ThemeToggle";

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
      router.push(json.redirect ?? "/pos/dashboard");
      router.refresh();
    } catch {
      toastError("Tidak dapat terhubung ke server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-mesh-gradient bg-slate-50 px-4 py-10 dark:bg-slate-950">
      <ThemeToggle className="fixed right-5 top-5" />
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white shadow-lg shadow-primary/40">
              <i className="fa-solid fa-cart-shopping" aria-hidden="true" />
            </span>
            <span className="font-heading text-xl font-bold">
              MediaSoft <span className="text-primary">POS</span> Online
            </span>
          </Link>
        </div>

        <div className="animate__animated animate__fadeInUp rounded-2xl border border-white/25 bg-white/70 p-8 shadow-2xl backdrop-blur-2xl dark:border-white/10 dark:bg-white/5">
          <h1 className="font-heading text-2xl font-bold">Selamat Datang Kembali</h1>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            Masuk untuk mengelola tokomu
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
            <TextInput
              id="email"
              label="Email"
              type="email"
              placeholder="nama@toko.com"
              autoComplete="email"
              error={errors.email?.message}
              {...register("email")}
            />
            <TextInput
              id="password"
              label="Password"
              type="password"
              placeholder="••••••••"
              autoComplete="current-password"
              error={errors.password?.message}
              {...register("password")}
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full cursor-pointer rounded-xl bg-primary py-3 text-sm font-semibold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <i className="fa-solid fa-spinner fa-spin mr-2" aria-hidden="true" />
                  Memproses…
                </>
              ) : (
                "Masuk"
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Belum punya toko?{" "}
            <Link href="/register" className="font-semibold text-primary hover:underline">
              Daftar gratis
            </Link>
          </p>
        </div>

        <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-white/30 p-3 text-center text-xs text-slate-500 backdrop-blur dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
          Demo: owner@toko-demo.test / password123 · Platform:
          superadmin@mediasoft.test / superadmin123
        </div>
      </div>
    </div>
  );
}
