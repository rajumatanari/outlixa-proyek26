"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import GlassButton from "@/components/ui/GlassButton";
import GlassModal from "@/components/ui/GlassModal";
import { SelectInput, TextInput } from "@/components/ui/form/Inputs";
import ImageUpload from "@/components/ui/form/ImageUpload";
import type { BarangRow, OpsiSelect } from "@/lib/types/master";

const skema = z.object({
  namaBarang: z.string().trim().min(2, "Nama barang minimal 2 karakter").max(150),
  deskripsiBarang: z.string().trim().max(255).or(z.literal("")),
  kdSatuan: z.string().min(1, "Satuan wajib dipilih"),
  kdKategoriBarang: z.string().optional(),
  stokAwal: z
    .number({ message: "Stok harus angka" })
    .int("Stok harus bilangan bulat")
    .min(0, "Stok tidak boleh negatif"),
});
export type BarangFormInput = z.infer<typeof skema>;

interface BarangFormModalProps {
  open: boolean;
  onClose: () => void;
  editTarget: BarangRow | null;
  satuanOpsi: OpsiSelect[];
  kategoriOpsi: OpsiSelect[];
  onSimpan: (v: BarangFormInput, foto: File | null) => Promise<void>;
}

/** Modal tambah/ubah barang — RHF + zod + upload CompressorJS. */
export default function BarangFormModal({
  open,
  onClose,
  editTarget,
  satuanOpsi,
  kategoriOpsi,
  onSimpan,
}: BarangFormModalProps) {
  const [foto, setFoto] = useState<File | null>(null);

  const form = useForm<BarangFormInput>({
    resolver: zodResolver(skema),
    defaultValues: {
      namaBarang: "",
      deskripsiBarang: "",
      kdSatuan: "",
      kdKategoriBarang: "",
      stokAwal: 0,
    },
  });

  // Reset setiap kali modal dibuka dengan target berbeda
  useEffect(() => {
    if (!open) return;
    setFoto(null);
    form.reset({
      namaBarang: editTarget?.namaBarang ?? "",
      deskripsiBarang: editTarget?.deskripsiBarang ?? "",
      kdSatuan: "",
      kdKategoriBarang: "",
      stokAwal: editTarget?.stok ?? 0,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editTarget]);

  const submit = async (v: BarangFormInput) => {
    await onSimpan(v, foto);
  };

  return (
    <GlassModal
      open={open}
      onClose={onClose}
      title={editTarget ? `Ubah ${editTarget.kdBarang}` : "Tambah Barang"}
      size="md"
    >
      <form onSubmit={form.handleSubmit(submit)} className="space-y-4" noValidate>
        {!editTarget && (
          <TextInput
            id="stokAwal"
            type="number"
            min={0}
            label="Stok Awal"
            error={form.formState.errors.stokAwal?.message}
            {...form.register("stokAwal", { valueAsNumber: true })}
          />
        )}
        <TextInput
          id="namaBarang"
          label="Nama Barang"
          placeholder="Indomie Goreng"
          error={form.formState.errors.namaBarang?.message}
          {...form.register("namaBarang")}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectInput
            id="kdSatuan"
            label="Satuan"
            options={[{ value: "", label: "— Pilih satuan —" }, ...satuanOpsi]}
            error={form.formState.errors.kdSatuan?.message}
            {...form.register("kdSatuan")}
          />
          <SelectInput
            id="kdKategoriBarang"
            label="Kategori"
            options={kategoriOpsi}
            {...form.register("kdKategoriBarang")}
          />
        </div>
        <TextInput
          id="deskripsiBarang"
          label="Deskripsi (opsional)"
          placeholder="Keterangan singkat barang"
          error={form.formState.errors.deskripsiBarang?.message}
          {...form.register("deskripsiBarang")}
        />

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-600 dark:text-slate-300">
            Foto Barang
          </label>
          <ImageUpload
            value={foto}
            onChange={(f) => setFoto(f)}
            previewUrl={editTarget?.fotoUrl ?? undefined}
            ariaLabel="Upload foto barang"
          />
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <GlassButton varian="ghost" type="button" onClick={onClose}>
            Batal
          </GlassButton>
          <GlassButton type="submit" disabled={form.formState.isSubmitting}>
            Simpan
          </GlassButton>
        </div>
      </form>
    </GlassModal>
  );
}
