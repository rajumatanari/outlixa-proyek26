"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import GlassButton from "@/components/ui/GlassButton";
import GlassModal from "@/components/ui/GlassModal";
import { RupiahInput, TextInput } from "@/components/ui/form/Inputs";
import { formatRupiah } from "@/lib/format";
import { hargaSetelahDiskon } from "@/lib/types/transaksi";

const skema = z.object({
  hargaBarang: z.number({ message: "Harga harus angka" }).min(0, "Harga tidak boleh negatif"),
  potongan: z
    .number({ message: "Potongan harus angka" })
    .int("Potongan harus bilangan bulat")
    .min(0, "Potongan tidak boleh negatif")
    .max(100, "Maksimal 100%"),
});
export type HargaFormInput = z.infer<typeof skema>;

interface HargaFormModalProps {
  open: boolean;
  onClose: () => void;
  target: {
    namaBarang: string;
    hargaModal: string | null;
    hargaAktif: string | null;
    potonganAktif: number | null;
  } | null;
  onSimpanDraft: (v: HargaFormInput) => Promise<void>;
}

/** Dialog "Atur Harga" — harga jual & potongan; harga modal readonly (alur lama §2.2). */
export default function HargaFormModal({ open, onClose, target, onSimpanDraft }: HargaFormModalProps) {
  const form = useForm<HargaFormInput>({
    resolver: zodResolver(skema),
    defaultValues: { hargaBarang: 0, potongan: 0 },
  });
  useEffect(() => {
    if (!open || !target) return;
    form.reset({
      hargaBarang: parseFloat(target.hargaAktif ?? "0") || 0,
      potongan: target.potonganAktif ?? 0,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, target]);
  const hargaAwal = Number(form.watch("hargaBarang")) || 0;
  const diskonPersen = Math.min(100, Math.max(0, Number(form.watch("potongan")) || 0));
  const hargaNetto = hargaSetelahDiskon(hargaAwal, diskonPersen);
  return (
    <GlassModal open={open} onClose={onClose} title={`Atur Harga: ${target?.namaBarang ?? ""}`} size="sm">
      <form onSubmit={form.handleSubmit(onSimpanDraft)} className="space-y-4" noValidate>
        {/* Harga modal readonly — mengikuti harga pembelian terakhir */}
        <div className="rounded-xl bg-surface-muted px-4 py-3 dark:bg-surface-dark">
          <p className="text-xs text-ink-soft dark:text-ink-faint">Harga Modal (otomatis dari pembelian)</p>
          <p className="font-data text-lg font-semibold">{formatRupiah(parseFloat(target?.hargaModal ?? "0"))}</p>
        </div>
        <Controller
          control={form.control}
          name="hargaBarang"
          render={({ field }) => (
            <RupiahInput
              id="hargaBarang"
              label="Harga Jual Baru"
              value={field.value}
              onChange={field.onChange}
              error={form.formState.errors.hargaBarang?.message}
            />
          )}
        />
        <TextInput
          id="potongan"
          type="number"
          min={0}
          max={100}
          label="Diskon (%)"
          error={form.formState.errors.potongan?.message}
          {...form.register("potongan", { valueAsNumber: true })}
        />
        <div className="rounded-xl border border-pv-lime/50 bg-pv-lime/20 px-4 py-3 dark:border-pv-lime/20 dark:bg-pv-lime/10">
          <p className="text-xs text-ink-soft dark:text-ink-faint">Harga setelah diskon</p>
          <p className="font-data text-lg font-semibold text-ink dark:text-pv-lime">
            {formatRupiah(hargaNetto)}
          </p>
          {diskonPersen > 0 && (
            <p className="font-data text-xs text-ink-faint">
              {formatRupiah(hargaAwal)} − {diskonPersen}% = {formatRupiah(hargaNetto)}
            </p>
          )}
        </div>
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
          <i className="fa-solid fa-circle-info mr-1.5" aria-hidden="true" />
          Disimpan sebagai <b>draft</b> — klik tombol Terapkan di daftar untuk mengaktifkan.
        </p>
        <div className="flex justify-end gap-2 pt-1">
          <GlassButton varian="ghost" type="button" onClick={onClose}>
            Batal
          </GlassButton>
          <GlassButton type="submit" disabled={form.formState.isSubmitting}>
            Simpan Draft
          </GlassButton>
        </div>
      </form>
    </GlassModal>
  );
}
