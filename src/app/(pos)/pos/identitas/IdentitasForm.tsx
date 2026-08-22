"use client";

import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import GlassButton from "@/components/ui/GlassButton";
import GlassCard from "@/components/ui/GlassCard";
import { TextInput } from "@/components/ui/form/Inputs";
import { Skeleton } from "@/components/ui/skeleton/Skeleton";
import { toastError, toastSuccess } from "@/components/ui/swal";

const skema = z.object({
  namatoko: z.string().trim().min(2, "Nama toko wajib diisi").max(255),
  alamattoko: z.string().trim().max(500).or(z.literal("")),
  nomortelptoko: z.string().trim().max(20).or(z.literal("")),
  nomorwaowner: z.string().trim().max(14).or(z.literal("")),
  alamatemailowner: z.string().trim().email("Format email tidak valid").or(z.literal("")),
});
type FormInput = z.infer<typeof skema>;

export default function IdentitasForm() {
  const [loading, setLoading] = useState(true);
  const form = useForm<FormInput>({
    resolver: zodResolver(skema),
    defaultValues: { namatoko: "", alamattoko: "", nomortelptoko: "", nomorwaowner: "", alamatemailowner: "" },
  });

  const muat = useCallback(async () => {
    try {
      const res = await fetch("/api/identitas");
      const json = await res.json();
      if (json.ok && json.data) {
        form.reset({
          namatoko: json.data.namatoko ?? "",
          alamattoko: json.data.alamattoko ?? "",
          nomortelptoko: json.data.nomortelptoko ?? "",
          nomorwaowner: json.data.nomorwaowner ?? "",
          alamatemailowner: json.data.alamatemailowner ?? "",
        });
      }
    } catch {
      toastError("Gagal memuat identitas");
    } finally {
      setLoading(false);
    }
  }, [form]);

  useEffect(() => {
    void muat();
  }, [muat]);

  async function simpan(v: FormInput) {
    try {
      const res = await fetch("/api/identitas", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(v),
      });
      const json = await res.json();
      if (!json.ok) {
        toastError(json.pesan ?? "Gagal menyimpan");
        return;
      }
      toastSuccess("Identitas toko tersimpan — dipakai di struk & laporan");
    } catch {
      toastError("Tidak dapat terhubung ke server");
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  return (
    <GlassCard className="p-6">
      <form onSubmit={form.handleSubmit(simpan)} className="space-y-4" noValidate>
        <TextInput id="namatoko" label="Nama Toko" error={form.formState.errors.namatoko?.message} {...form.register("namatoko")} />
        <TextInput id="alamattoko" label="Alamat" placeholder="Jl. Merdeka No. 10" error={form.formState.errors.alamattoko?.message} {...form.register("alamattoko")} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput id="nomortelptoko" label="Telepon Toko" error={form.formState.errors.nomortelptoko?.message} {...form.register("nomortelptoko")} />
          <TextInput id="nomorwaowner" label="WA Owner" placeholder="08xxxxxxxxxx" error={form.formState.errors.nomorwaowner?.message} {...form.register("nomorwaowner")} />
        </div>
        <TextInput id="alamatemailowner" type="email" label="Email Owner" error={form.formState.errors.alamatemailowner?.message} {...form.register("alamatemailowner")} />
        <GlassButton type="submit" ikon="fa-solid fa-floppy-disk" disabled={form.formState.isSubmitting}>
          Simpan Identitas
        </GlassButton>
      </form>
    </GlassCard>
  );
}
