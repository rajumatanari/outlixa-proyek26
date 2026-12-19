"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import GlassButton from "@/components/ui/GlassButton";
import GlassModal from "@/components/ui/GlassModal";
import { PhoneInput, TextInput } from "@/components/ui/form/Inputs";
import type { SupplierRow } from "@/lib/types/master";

const skema = z.object({
  namaSuplier: z.string().trim().min(2, "Nama supplier minimal 2 karakter").max(150),
  alamatSuplier: z.string().trim().max(255).or(z.literal("")),
  noTelpHp: z
    .string()
    .trim()
    .max(14, "Maksimal 14 digit")
    .regex(/^[0-9+\-]*$/, "Hanya angka, + dan -")
    .or(z.literal("")),
});
export type SupplierFormInput = z.infer<typeof skema>;

interface SupplierFormModalProps {
  open: boolean;
  onClose: () => void;
  editTarget: SupplierRow | null;
  onSimpan: (v: SupplierFormInput) => Promise<void>;
}

/** Modal tambah/ubah supplier. */
export default function SupplierFormModal({ open, onClose, editTarget, onSimpan }: SupplierFormModalProps) {
  const form = useForm<SupplierFormInput>({
    resolver: zodResolver(skema),
    defaultValues: { namaSuplier: "", alamatSuplier: "", noTelpHp: "" },
  });
  useEffect(() => {
    if (!open) return;
    form.reset({
      namaSuplier: editTarget?.namaSuplier ?? "",
      alamatSuplier: editTarget?.alamatSuplier ?? "",
      noTelpHp: editTarget?.noTelpHp ?? "",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editTarget]);
  return (
    <GlassModal
      open={open}
      onClose={onClose}
      title={editTarget ? `Ubah ${editTarget.kdSuplier}` : "Tambah Supplier"}
    >
      <form onSubmit={form.handleSubmit(onSimpan)} className="space-y-4" noValidate>
        <TextInput
          id="namaSuplier"
          label="Nama Supplier"
          placeholder="CV. Sumber Makmur"
          error={form.formState.errors.namaSuplier?.message}
          {...form.register("namaSuplier")}
        />
        <Controller
          control={form.control}
          name="noTelpHp"
          render={({ field }) => (
            <PhoneInput
              id="noTelpHp"
              label="Telepon / WA"
              placeholder="08xxxxxxxxxx"
              value={field.value}
              onChange={field.onChange}
              error={form.formState.errors.noTelpHp?.message}
            />
          )}
        />
        <TextInput
          id="alamatSuplier"
          label="Alamat"
          placeholder="Alamat lengkap supplier"
          error={form.formState.errors.alamatSuplier?.message}
          {...form.register("alamatSuplier")}
        />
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
