"use client";

import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import GlassButton from "@/components/ui/GlassButton";
import GlassCard from "@/components/ui/GlassCard";
import { PhoneInput, TextInput } from "@/components/ui/form/Inputs";
import { Skeleton } from "@/components/ui/skeleton/Skeleton";
import { toastError, toastSuccess } from "@/components/ui/swal";
import { ambilJson, type ApiSukses } from "@/lib/queries";

const skema = z.object({
  namatoko: z.string().trim().min(2, "Nama toko wajib diisi").max(255),
  alamattoko: z.string().trim().max(500).or(z.literal("")),
  nomortelptoko: z.string().trim().max(20).or(z.literal("")),
  nomorwaowner: z.string().trim().max(14).or(z.literal("")),
  alamatemailowner: z.string().trim().email("Format email tidak valid").or(z.literal("")),
});
type FormInput = z.infer<typeof skema>;

interface IdentitasRow {
  namatoko: string | null;
  alamattoko: string | null;
  nomortelptoko: string | null;
  nomorwaowner: string | null;
  alamatemailowner: string | null;
}

export default function IdentitasForm() {
  const queryClient = useQueryClient();
  const form = useForm<FormInput>({
    resolver: zodResolver(skema),
    defaultValues: {
      namatoko: "",
      alamattoko: "",
      nomortelptoko: "",
      nomorwaowner: "",
      alamatemailowner: "",
    },
  });
  const { data, isPending } = useQuery<IdentitasRow | null>({
    queryKey: ["identitas"],
    queryFn: async () => {
      try {
        const json = await ambilJson<ApiSukses<IdentitasRow | null>>(
          "/api/identitas",
          undefined,
          "Gagal memuat identitas"
        );
        return json.data;
      } catch (e) {
        toastError(e instanceof Error && e.message ? e.message : "Gagal memuat identitas");
        throw e;
      }
    },
  });
  useEffect(() => {
    if (data) {
      form.reset({
        namatoko: data.namatoko ?? "",
        alamattoko: data.alamattoko ?? "",
        nomortelptoko: data.nomortelptoko ?? "",
        nomorwaowner: data.nomorwaowner ?? "",
        alamatemailowner: data.alamatemailowner ?? "",
      });
    }
  }, [data, form]);
  const simpanMutasi = useMutation({
    mutationFn: async (v: FormInput) =>
      ambilJson<ApiSukses<unknown>>(
        "/api/identitas",
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(v),
        },
        "Gagal menyimpan"
      ),
    onSuccess: () => {
      toastSuccess("Identitas toko tersimpan — dipakai di struk & laporan");
      void queryClient.invalidateQueries({ queryKey: ["identitas"] });
    },
    onError: (e) => toastError(e.message),
  });
  async function simpan(v: FormInput) {
    try {
      await simpanMutasi.mutateAsync(v);
    } catch {
      // pesan sudah ditampilkan onError
    }
  }
  if (isPending) {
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
        <TextInput
          id="namatoko"
          label="Nama Toko"
          error={form.formState.errors.namatoko?.message}
          {...form.register("namatoko")}
        />
        <TextInput
          id="alamattoko"
          label="Alamat"
          placeholder="Jl. Merdeka No. 10"
          error={form.formState.errors.alamattoko?.message}
          {...form.register("alamattoko")}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Controller
            control={form.control}
            name="nomortelptoko"
            render={({ field }) => (
              <PhoneInput
                id="nomortelptoko"
                label="Telepon Toko"
                placeholder="08xxxxxxxxxx"
                value={field.value}
                onChange={field.onChange}
                error={form.formState.errors.nomortelptoko?.message}
              />
            )}
          />
          <Controller
            control={form.control}
            name="nomorwaowner"
            render={({ field }) => (
              <PhoneInput
                id="nomorwaowner"
                label="WA Owner"
                placeholder="08xxxxxxxxxx"
                value={field.value}
                onChange={field.onChange}
                error={form.formState.errors.nomorwaowner?.message}
              />
            )}
          />
        </div>
        <TextInput
          id="alamatemailowner"
          type="email"
          label="Email Owner"
          error={form.formState.errors.alamatemailowner?.message}
          {...form.register("alamatemailowner")}
        />
        <GlassButton type="submit" ikon="fa-solid fa-floppy-disk" disabled={form.formState.isSubmitting}>
          Simpan Identitas
        </GlassButton>
      </form>
    </GlassCard>
  );
}
