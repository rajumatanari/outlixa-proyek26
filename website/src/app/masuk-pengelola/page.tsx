"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginInput } from "@/lib/validators/auth";
import { TextInput, PasswordInput } from "@/components/ui/form/Inputs";
import { toastError } from "@/components/ui/swal";
import AuthShell from "@/components/auth/AuthShell";

export default function MasukPengelolaPage() {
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
      const res = await fetch("/api/auth/login-pengelola", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        toastError(json.pesan ?? "Login gagal");
        return;
      }
      router.push(json.redirect ?? "/platform/dashboard");
      router.refresh();
    } catch {
      toastError("Tidak dapat terhubung ke server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      variant="platform"
      welcome
      eyebrow="Akses terbatas"
      title="Masuk pengelola"
      subtitle="Area khusus pengelola platform STRONEX."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <TextInput
          id="email"
          label="Email"
          type="email"
          placeholder="nama@pengelola.com"
          autoComplete="email"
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
        <button
          type="submit"
          disabled={loading}
          className="w-full cursor-pointer rounded-[14px] bg-pv-ink py-3.5 text-sm font-semibold text-white shadow-pv-soft transition hover:-translate-y-0.5 hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pv-lime focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-pv-lime dark:text-pv-ink dark:hover:bg-pv-lime-dark"
        >
          {loading ? (
            <>
              <i className="fa-solid fa-spinner fa-spin mr-2" aria-hidden="true" />
              Memproses…
            </>
          ) : (
            <>
              Masuk Panel
              <i className="fa-solid fa-shield-halved ml-2 text-pv-lime dark:text-pv-ink" aria-hidden="true" />
            </>
          )}
        </button>
      </form>
    </AuthShell>
  );
}
