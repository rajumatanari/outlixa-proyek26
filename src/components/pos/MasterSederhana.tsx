"use client";

import { useCallback, useEffect, useState } from "react";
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
  const [data, setData] = useState<BarisData[] | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<BarisData | null>(null);

  const muat = useCallback(async () => {
    try {
      const res = await fetch(apiPath);
      const json = await res.json();
      if (!json.ok) {
        toastError("Gagal memuat data");
        return;
      }
      setData(json.data.map((r: Record<string, unknown>) => ({
        kd: Number(r.kd ?? r.kdSatuan ?? r.kdKategoriBarang),
        nama: String(r.nama),
      })));
    } catch {
      toastError("Tidak dapat terhubung ke server");
    }
  }, [apiPath]);

  useEffect(() => {
    void muat();
  }, [muat]);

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

  async function simpan(v: FormInput) {
    try {
      const payload = editTarget
        ? { kd: editTarget.kd, nama: v.nama }
        : { nama: v.nama };
      const res = await fetch(apiPath, {
        method: editTarget ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        toastError(json.pesan ?? "Gagal menyimpan");
        return;
      }
      toastSuccess(editTarget ? "Berhasil diubah" : "Berhasil ditambahkan");
      setModalOpen(false);
      void muat();
    } catch {
      toastError("Tidak dapat terhubung ke server");
    }
  }

  async function hapus(b: BarisData) {
    if (!(await confirmHapus(`Hapus "${b.nama}"?`, "Tindakan ini tidak bisa dibatalkan."))) return;
    try {
      const res = await fetch(`${apiPath}?kd=${b.kd}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        toastError(json.pesan ?? "Gagal menghapus");
        return;
      }
      toastSuccess("Terhapus");
      void muat();
    } catch {
      toastError("Tidak dapat terhubung ke server");
    }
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

      {data === null ? (
        <SkeletonTable rows={5} cols={2} />
      ) : data.length === 0 ? (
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
        <DataTable columns={columns} data={data} pageSize={12} />
      )}

      <GlassModal open={modalOpen} onClose={() => setModalOpen(false)} title={editTarget ? `Ubah ${judulKolomNama}` : `Tambah ${judulKolomNama}`} size="sm">
        <form onSubmit={form.handleSubmit(simpan)} className="space-y-4" noValidate>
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
            <GlassButton type="submit" disabled={form.formState.isSubmitting}>
              Simpan
            </GlassButton>
          </div>
        </form>
      </GlassModal>
    </>
  );
}
