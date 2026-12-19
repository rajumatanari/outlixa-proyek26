"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import GlassButton from "@/components/ui/GlassButton";
import { PhoneInput, TextInput } from "@/components/ui/form/Inputs";
import { toastError, toastSuccess } from "@/components/ui/swal";
import { ambilJson, type ApiSukses } from "@/lib/queries";

export interface TokoProfil {
  id: number;
  namaToko: string;
  emailOwner: string;
  telepon: string | null;
  alamat: string | null;
}

const skema = z.object({
  namaToko: z.string().trim().min(3, "Nama toko minimal 3 karakter").max(150, "Maksimal 150 karakter"),
  emailOwner: z.string().trim().email("Format email tidak valid"),
  telepon: z
    .string()
    .trim()
    .max(20, "Maksimal 20 karakter")
    .regex(/^[\d\s()+-]*$/, "Nomor telepon tidak valid"),
  alamat: z.string().trim().max(500, "Maksimal 500 karakter"),
});
type FormInput = z.infer<typeof skema>;

/** Editor profil toko di panel pengelola (PATCH /api/platform/toko) — tampil/ubah inline. */
export default function TokoProfilEditor({ toko }: { toko: TokoProfil }) {
  const router = useRouter();
  const [edit, setEdit] = useState(false);
  const form = useForm<FormInput>({
    resolver: zodResolver(skema),
    defaultValues: {
      namaToko: toko.namaToko,
      emailOwner: toko.emailOwner,
      telepon: toko.telepon ?? "",
      alamat: toko.alamat ?? "",
    },
  });
  // Data server berubah (setelah router.refresh) → sinkronkan ulang form.
  useEffect(() => {
    form.reset({
      namaToko: toko.namaToko,
      emailOwner: toko.emailOwner,
      telepon: toko.telepon ?? "",
      alamat: toko.alamat ?? "",
    });
  }, [toko, form]);
  const simpan = useMutation({
    mutationFn: async (v: FormInput) =>
      ambilJson<ApiSukses<unknown>>(
        "/api/platform/toko",
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: toko.id, ...v }),
        },
        "Gagal menyimpan profil"
      ),
    onSuccess: () => {
      toastSuccess("Profil toko diperbarui");
      setEdit(false);
      router.refresh();
    },
    onError: (e) => toastError(e.message),
  });
  if (!edit) {
    return (
      <div className="mt-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Nama Toko</p>
            <p className="mt-1 text-sm font-medium">{toko.namaToko}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Email Owner</p>
            <p className="mt-1 text-sm font-medium">{toko.emailOwner}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Telepon</p>
            <p className="mt-1 text-sm font-medium">{toko.telepon || "-"}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Alamat</p>
            <p className="mt-1 text-sm font-medium">{toko.alamat || "-"}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setEdit(true)}
          className="mt-4 cursor-pointer rounded-[10px] border border-pv-ink/30 px-3 py-2 text-xs font-semibold text-ink transition hover:bg-pv-lime/40 dark:border-line-dark dark:hover:bg-pv-lime/15"
        >
          <i className="fa-solid fa-pen mr-1.5" aria-hidden="true" />
          Edit Profil
        </button>
      </div>
    );
  }
  return (
    <form onSubmit={form.handleSubmit((v) => simpan.mutate(v))} className="mt-3 space-y-3" noValidate>
      <TextInput
        id="namaToko"
        label="Nama Toko"
        error={form.formState.errors.namaToko?.message}
        {...form.register("namaToko")}
      />
      <TextInput
        id="emailOwner"
        type="email"
        label="Email Owner"
        error={form.formState.errors.emailOwner?.message}
        {...form.register("emailOwner")}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <Controller
          control={form.control}
          name="telepon"
          render={({ field }) => (
            <PhoneInput
              id="telepon"
              label="Telepon"
              placeholder="08xxxxxxxxxx"
              value={field.value}
              onChange={field.onChange}
              error={form.formState.errors.telepon?.message}
            />
          )}
        />
        <TextInput
          id="alamat"
          label="Alamat"
          error={form.formState.errors.alamat?.message}
          {...form.register("alamat")}
        />
      </div>
      <div className="flex gap-2">
        <GlassButton
          type="submit"
          ikon="fa-solid fa-floppy-disk"
          disabled={simpan.isPending || form.formState.isSubmitting}
        >
          Simpan
        </GlassButton>
        <button
          type="button"
          disabled={simpan.isPending}
          onClick={() => {
            setEdit(false);
            form.reset();
          }}
          className="cursor-pointer rounded-xl border border-line px-4 py-2 text-xs font-semibold text-ink-soft transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-60 dark:border-line-dark dark:text-slate-300 dark:hover:bg-surface-muted/5"
        >
          <i className="fa-solid fa-xmark mr-1.5" aria-hidden="true" />
          Batal
        </button>
      </div>
    </form>
  );
}
