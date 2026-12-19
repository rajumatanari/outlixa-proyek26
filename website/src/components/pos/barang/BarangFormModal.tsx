"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import GlassButton from "@/components/ui/GlassButton";
import GlassModal from "@/components/ui/GlassModal";
import { SelectInput, TextInput } from "@/components/ui/form/Inputs";
import ImageUpload from "@/components/ui/form/ImageUpload";
import { formatRupiah } from "@/lib/format";
import { hargaSetelahDiskon } from "@/lib/types/transaksi";
import type { BarangRow, OpsiSelect } from "@/lib/types/master";

const skema = z.object({
  kdBarang: z
    .string()
    .trim()
    .min(1, "Kode barang wajib diisi")
    .max(25, "Kode barang maksimal 25 karakter"),
  namaBarang: z.string().trim().min(2, "Nama barang minimal 2 karakter").max(150),
  deskripsiBarang: z.string().trim().max(255).or(z.literal("")),
  kdSatuan: z.string().min(1, "Satuan wajib dipilih"),
  kdKategoriBarang: z.string().optional(),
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
      kdBarang: "",
      namaBarang: "",
      deskripsiBarang: "",
      kdSatuan: "",
      kdKategoriBarang: "",
    },
  });
  // Reset setiap kali modal dibuka dengan target berbeda
  useEffect(() => {
    if (!open) return;
    setFoto(null);
    form.reset({
      kdBarang: editTarget?.kdBarang ?? "",
      namaBarang: editTarget?.namaBarang ?? "",
      deskripsiBarang: editTarget?.deskripsiBarang ?? "",
      kdSatuan: "",
      kdKategoriBarang: "",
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
        <TextInput
          id="kdBarang"
          label="Kode Barang"
          placeholder="Scan / ketik kode dari barcode atau QR"
          autoComplete="off"
          error={form.formState.errors.kdBarang?.message}
          {...form.register("kdBarang")}
        />
        <p className="-mt-2 text-xs text-ink-faint dark:text-ink-soft">
          <i className="fa-solid fa-barcode mr-1.5" aria-hidden="true" />
          Kode barang diketik manual atau di-scan dari barcode/QR yang tertera — tidak dibuat otomatis.
        </p>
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
        {satuanOpsi.length === 0 && (
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
            <i className="fa-solid fa-triangle-exclamation mr-1.5" aria-hidden="true" />
            Belum ada Satuan di toko ini — pilihan satuan kosong sehingga barang tidak bisa disimpan. Tambah
            dulu satu satuan di{" "}
            <Link href="/pos/satuan" className="font-semibold underline">
              menu Satuan
            </Link>
            .
          </p>
        )}
        {editTarget ? (
          <p className="rounded-lg bg-surface-muted px-3 py-2 text-xs text-ink-soft dark:bg-surface-dark dark:text-slate-300">
            Harga aktif:{" "}
            <b className="font-data">
              {formatRupiah(
                hargaSetelahDiskon(parseFloat(editTarget.hargaJual || "0"), editTarget.potongan ?? 0)
              )}
            </b>
            {editTarget.potongan ? (
              <>
                {" "}
                (diskon {editTarget.potongan}% dari{" "}
                <s className="font-data">{formatRupiah(parseFloat(editTarget.hargaJual || "0"))}</s>)
              </>
            ) : (
              ""
            )}
            {" — "}mengubah harga lewat{" "}
            <Link href="/pos/setting-harga" className="font-semibold underline">
              Setting Harga
            </Link>{" "}
            (tercatat di histori harga).
          </p>
        ) : (
          <p className="rounded-lg bg-surface-muted px-3 py-2 text-xs text-ink-soft dark:bg-surface-dark dark:text-slate-300">
            <i className="fa-solid fa-circle-info mr-1.5" aria-hidden="true" />
            Harga jual diatur di menu{" "}
            <Link href="/pos/setting-harga" className="font-semibold underline">
              Setting Harga
            </Link>
            ; harga modal diperbarui otomatis dari pembelian supplier.
          </p>
        )}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink-soft dark:text-slate-300">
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
