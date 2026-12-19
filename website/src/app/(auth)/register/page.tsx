"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, type RegisterInput } from "@/lib/validators/auth";
import { PasswordInput, TextInput } from "@/components/ui/form/Inputs";
import { toastError, toastSuccess } from "@/components/ui/swal";
import LoginShell from "@/components/auth/LoginShell";

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterInput) => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        toastError(json.pesan ?? "Pendaftaran gagal");
        return;
      }
      toastSuccess("Pendaftaran berhasil. Membuka dashboard…");
      router.push(json.redirect ?? "/pos/dashboard");
      router.refresh();
    } catch {
      toastError("Tidak dapat terhubung ke server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <LoginShell
      title="Daftarkan toko baru"
      subtitle="Gratis trial 14 hari — tanpa kartu kredit."
      actionHref="/login"
      actionLabel="Masuk"
      welcomeVariant="register"
      carousel
      footer={
        <>
          Sudah punya akun?{" "}
          <Link
            href="/login"
            className="font-semibold text-ink underline decoration-pv-lime decoration-[3px] underline-offset-4 transition-colors hover:text-ink/70 dark:text-pv-lime dark:hover:text-pv-lime/80"
          >
            Masuk di sini
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate aria-busy={loading}>
        <TextInput
          id="namaToko"
          label="Nama Toko"
          placeholder="Toko Maju Jaya"
          autoFocus
          error={errors.namaToko?.message}
          {...register("namaToko")}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput
            id="emailOwner"
            label="Email"
            type="email"
            placeholder="nama@email.com"
            autoComplete="email"
            error={errors.emailOwner?.message}
            {...register("emailOwner")}
          />
          <TextInput
            id="namaLengkap"
            label="Nama Lengkap"
            placeholder="Budi Santoso"
            error={errors.namaLengkap?.message}
            {...register("namaLengkap")}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <PasswordInput
            id="password"
            label="Password"
            placeholder="Minimal 8 karakter"
            autoComplete="new-password"
            error={errors.password?.message}
            {...register("password")}
          />
          <PasswordInput
            id="konfirmasiPassword"
            label="Ulangi Password"
            placeholder="Ulangi password"
            autoComplete="new-password"
            error={errors.konfirmasiPassword?.message}
            {...register("konfirmasiPassword")}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="login-submit flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pv-ink/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:focus-visible:ring-pv-lime/60"
        >
          {loading ? (
            <>
              <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />
              Mendaftarkan…
            </>
          ) : (
            "Daftar & mulai trial"
          )}
        </button>
      </form>
    </LoginShell>
  );
}
