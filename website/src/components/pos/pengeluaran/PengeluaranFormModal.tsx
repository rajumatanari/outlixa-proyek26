"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import GlassButton from "@/components/ui/GlassButton";
import GlassModal from "@/components/ui/GlassModal";
import FlatpickrCalendar from "@/components/ui/FlatpickrCalendar";
import { RupiahInput, SelectInput, TextInput } from "@/components/ui/form/Inputs";
import { KATEGORI_PENGELUARAN, METODE_PEMBAYARAN, type PengeluaranRow } from "@/lib/types/keuangan";

const skema = z.object({
  tanggal: z.string().min(1, "Tanggal wajib diisi"),
  kategori: z.enum(["sewa", "listrik", "gaji", "transport", "lainnya"]),
  nominal: z.number().positive("Nominal harus lebih dari 0"),
  keterangan: z.string().trim().max(255, "Maksimal 255 karakter").or(z.literal("")),
  metodeBayar: z.enum(["TUNAI", "QRIS", "TRANSFER", "DEBIT"]),
});
export type PengeluaranFormInput = z.infer<typeof skema>;

interface PengeluaranFormModalProps {
  open: boolean;
  onClose: () => void;
  editTarget: PengeluaranRow | null;
  onSimpan: (v: PengeluaranFormInput) => Promise<void>;
}

function tanggalHariIni(): string {
  const d = new Date();
  const lokal = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return lokal.toISOString().slice(0, 10);
}

export default function PengeluaranFormModal({
  open,
  onClose,
  editTarget,
  onSimpan,
}: PengeluaranFormModalProps) {
  const form = useForm<PengeluaranFormInput>({
    resolver: zodResolver(skema),
    defaultValues: {
      tanggal: tanggalHariIni(),
      kategori: "lainnya",
      nominal: 0,
      keterangan: "",
      metodeBayar: "TUNAI",
    },
  });
  useEffect(() => {
    if (!open) return;
    form.reset({
      tanggal: editTarget?.tanggal ?? tanggalHariIni(),
      kategori: (editTarget?.kategori as PengeluaranFormInput["kategori"]) ?? "lainnya",
      nominal: editTarget ? Number(editTarget.nominal) : 0,
      keterangan: editTarget?.keterangan ?? "",
      metodeBayar: (editTarget?.metodeBayar as PengeluaranFormInput["metodeBayar"]) ?? "TUNAI",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editTarget]);
  return (
    <GlassModal
      open={open}
      onClose={onClose}
      title={editTarget ? "Ubah Biaya Operasional" : "Tambah Biaya Operasional"}
    >
      <form onSubmit={form.handleSubmit(onSimpan)} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Controller
            control={form.control}
            name="tanggal"
            render={({ field }) => (
              <FlatpickrCalendar
                id="tanggal"
                label="Tanggal"
                dateFormat="Y-m-d"
                placeholder="Pilih tanggal"
                value={field.value}
                onChange={(v) => field.onChange(typeof v === "string" ? v : (v[0] ?? ""))}
                error={form.formState.errors.tanggal?.message}
              />
            )}
          />
          <SelectInput
            id="kategori"
            label="Kategori"
            options={[...KATEGORI_PENGELUARAN]}
            error={form.formState.errors.kategori?.message}
            {...form.register("kategori")}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Controller
            control={form.control}
            name="nominal"
            render={({ field }) => (
              <RupiahInput
                id="nominal"
                label="Nominal"
                value={field.value}
                onChange={field.onChange}
                error={form.formState.errors.nominal?.message}
              />
            )}
          />
          <SelectInput
            id="metodeBayar"
            label="Metode Bayar"
            options={[...METODE_PEMBAYARAN]}
            error={form.formState.errors.metodeBayar?.message}
            {...form.register("metodeBayar")}
          />
        </div>
        <TextInput
          id="keterangan"
          label="Keterangan"
          placeholder="Contoh: sewa kios bulan Desember"
          error={form.formState.errors.keterangan?.message}
          {...form.register("keterangan")}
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
