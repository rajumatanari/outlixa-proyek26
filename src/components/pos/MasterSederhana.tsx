"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import DataTable from "@/components/ui/DataTable";
import GlassButton from "@/components/ui/GlassButton";
import GlassModal from "@/components/ui/GlassModal";
import { TextInput } from "@/components/ui/form/Inputs";
import { SkeletonTable, EmptyState } from "@/components/ui/skeleton/Skeleton";
import { toastError, toastSuccess, confirmHapus } from "@/components/ui/swal";
import { ambilJson, useApiList, type ApiSukses } from "@/lib/queries";

const skema = z.object({
  nama: z.string().trim().min(1, "Nama wajib diisi").max(50),
});
type FormInput = z.infer<typeof skema>;

interface BarisData {
  kd: number;
  nama: string;
}

interface MasterSederhanaProps {
  apiPath: string;
  menuCode: string;
  judulKolomNama: string;
  bolehSimpan: boolean;
  bolehUbah: boolean;
  bolehHapus: boolean;
}

/** CRUD generik satu-field untuk Satuan & Kategori Barang. */
export default function MasterSederhana({
  apiPath,
  menuCode,
  judulKolomNama,
  bolehSimpan,
  bolehUbah,
  bolehHapus,
}: MasterSederhanaProps) {
  const queryClient = useQueryClient();
  // Namespace "master" — hindari tabrakan cache dengan key opsi ["satuan"]/["kategori"] di BarangManager.
  const queryKey = ["master", apiPath.replace(/^\/api\//, "")];
  const { data, isPending } = useApiList<Record<string, unknown>, BarisData>(
    queryKey,
    apiPath,
    {
      peta: (rows) =>
        rows.map((r) => ({
          kd: Number(r.kd ?? r.kdSatuan ?? r.kdKategoriBarang),
          nama: String(r.nama ?? r.namaSatuan ?? r.kategoriBarang),
        })),
    },
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<BarisData | null>(null);

  const form = useForm<FormInput>({
    resolver: zodResolver(skema),
    defaultValues: { nama: "" },
  });

  function bukaTambah() {
    setEditTarget(null);
    form.reset({ nama: "" });
    setModalOpen(true);
  }

  function bukaEdit(b: BarisData) {
    setEditTarget(b);
    form.reset({ nama: b.nama });
    setModalOpen(true);
  }

  const simpanMutasi = useMutation({
    mutationFn: async (v: FormInput) => {
      const payload = editTarget
        ? { kd: editTarget.kd, nama: v.nama }
        : { nama: v.nama };
      return ambilJson<ApiSukses<unknown>>(
        apiPath,
        {
          method: editTarget ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
        "Gagal menyimpan",
      );
    },
    onSuccess: () => {
      toastSuccess(editTarget ? "Berhasil diubah" : "Berhasil ditambahkan");
      setModalOpen(false);
      void queryClient.invalidateQueries({ queryKey });
    },
    onError: (e) => toastError(e.message),
  });

  const hapusMutasi = useMutation({
    mutationFn: async (b: BarisData) =>
      ambilJson<ApiSukses<unknown>>(`${apiPath}?kd=${b.kd}`, { method: "DELETE" }, "Gagal menghapus"),
    onSuccess: () => {
      toastSuccess("Terhapus");
      void queryClient.invalidateQueries({ queryKey });
    },
    onError: (e) => toastError(e.message),
  });

  async function hapus(b: BarisData) {
    if (!(await confirmHapus(`Hapus "${b.nama}"?`, "Tindakan ini tidak bisa dibatalkan."))) return;
    hapusMutasi.mutate(b);
  }

  const columns: ColumnDef<BarisData, unknown>[] = [
    {
      accessorKey: "nama",
      header: judulKolomNama,
      cell: (c) => (
        <span className="font-medium">{c.getValue<string>()}</span>
      ),
    },
    {
      id: "aksi",
      header: "",
      enableSorting: false,
      cell: (c) => {
        const b = c.row.original;
        return (
          <div className="flex justify-end gap-2">
            {bolehUbah && (
              <button
                type="button"
                onClick={() => bukaEdit(b)}
                className="cursor-pointer rounded-lg border border-primary/40 px-3 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary/10"
              >
                <i className="fa-solid fa-pen mr-1.5" aria-hidden="true" />
                Ubah
              </button>
            )}
            {bolehHapus && (
              <button
                type="button"
                onClick={() => hapus(b)}
                className="cursor-pointer rounded-lg border border-destructive/40 px-3 py-1.5 text-xs font-semibold text-destructive transition hover:bg-red-50 dark:hover:bg-red-500/10"
              >
                <i className="fa-solid fa-trash-can mr-1.5" aria-hidden="true" />
                Hapus
              </button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <>
      <div className="mb-4">
        {bolehSimpan && (
          <GlassButton ikon="fa-solid fa-plus" onClick={bukaTambah}>
            Tambah
          </GlassButton>
        )}
      </div>

      {isPending ? (
        <SkeletonTable rows={5} cols={2} />
      ) : (data ?? []).length === 0 ? (
        <EmptyState
          icon={menuCode === "nav_satuan" ? "fa-solid fa-layer-group" : "fa-solid fa-tags"}
          title="Data belum ada"
          description={
            bolehSimpan
              ? `Klik tombol Tambah untuk membuat ${judulKolomNama.toLowerCase()} pertama.`
              : undefined
          }
          action={bolehSimpan ? (
            <GlassButton ikon="fa-solid fa-plus" onClick={bukaTambah}>
              Tambah Sekarang
            </GlassButton>
          ) : undefined}
        />
      ) : (
        <DataTable columns={columns} data={data ?? []} pageSize={12} />
      )}

      <GlassModal open={modalOpen} onClose={() => setModalOpen(false)} title={editTarget ? `Ubah ${judulKolomNama}` : `Tambah ${judulKolomNama}`} size="sm">
        <form onSubmit={form.handleSubmit((v) => simpanMutasi.mutate(v))} className="space-y-4" noValidate>
          <TextInput
            id="nama"
            label={judulKolomNama}
            placeholder={`Masukkan ${judulKolomNama.toLowerCase()}`}
            error={form.formState.errors.nama?.message}
            {...form.register("nama")}
          />
          <div className="flex justify-end gap-2 pt-1">
            <GlassButton varian="ghost" type="button" onClick={() => setModalOpen(false)}>
              Batal
            </GlassButton>
            <GlassButton type="submit" disabled={simpanMutasi.isPending}>
              Simpan
            </GlassButton>
          </div>
        </form>
      </GlassModal>
    </>
  );
}
