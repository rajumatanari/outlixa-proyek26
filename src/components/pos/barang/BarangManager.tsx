"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import DataTable from "@/components/ui/DataTable";
import GlassButton from "@/components/ui/GlassButton";
import { SkeletonTable } from "@/components/ui/skeleton/Skeleton";
import { toastError, toastSuccess, confirmHapus } from "@/components/ui/swal";
import { ambilJson, useApiList, type ApiSukses } from "@/lib/queries";
import { buatKolomBarang } from "./BarangColumns";
import BarangFormModal, { type BarangFormInput } from "./BarangFormModal";
import type { BarangRow, IzinFlags, OpsiSelect } from "@/lib/types/master";

/** Orkestrator modul Barang — TanStack Query + aksi hapus (plan.md §12). */
export default function BarangManager({ bolehSimpan, bolehUbah, bolehHapus }: IzinFlags) {
  const queryClient = useQueryClient();
  const { data, isPending } = useApiList<BarangRow>(["barang"], "/api/barang");
  const { data: satuanOpsi } = useApiList<
    { kdSatuan: number; namaSatuan: string },
    OpsiSelect
  >(["satuan"], "/api/satuan", {
    peta: (rows) => rows.map((s) => ({ value: String(s.kdSatuan), label: s.namaSatuan })),
  });
  const { data: kategoriOpsi } = useApiList<
    { kdKategoriBarang: number; kategoriBarang: string },
    OpsiSelect
  >(["kategori"], "/api/kategori", {
    peta: (rows) => [
      { value: "", label: "— Tanpa kategori —" },
      ...rows.map((k) => ({ value: String(k.kdKategoriBarang), label: k.kategoriBarang })),
    ],
  });
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<BarangRow | null>(null);

  function bukaTambah() {
    setEditTarget(null);
    setModalOpen(true);
  }

  const simpanMutasi = useMutation({
    mutationFn: async (v: { input: BarangFormInput; foto: File | null }) => {
      const { input, foto } = v;
      const fd = new FormData();
      fd.set("namaBarang", input.namaBarang);
      fd.set("deskripsiBarang", input.deskripsiBarang ?? "");
      fd.set("kdSatuan", input.kdSatuan);
      fd.set("kdKategoriBarang", input.kdKategoriBarang ?? "");
      if (editTarget) {
        fd.set("id", String(editTarget.id));
        fd.set("kdBarang", editTarget.kdBarang);
      } else {
        fd.set("stokAwal", String(input.stokAwal ?? 0));
      }
      if (foto) fd.set("foto", foto);

      return ambilJson<ApiSukses<unknown>>(
        "/api/barang",
        { method: editTarget ? "PATCH" : "POST", body: fd },
        "Gagal menyimpan",
      );
    },
    onSuccess: () => {
      toastSuccess(editTarget ? "Barang diperbarui" : "Barang ditambahkan");
      setModalOpen(false);
      void queryClient.invalidateQueries({ queryKey: ["barang"] });
    },
    onError: (e) => toastError(e.message),
  });

  async function simpan(v: BarangFormInput, foto: File | null): Promise<void> {
    try {
      await simpanMutasi.mutateAsync({ input: v, foto });
    } catch {
      // pesan sudah ditampilkan onError
    }
  }

  const hapusMutasi = useMutation({
    mutationFn: async (b: BarangRow) =>
      ambilJson<ApiSukses<unknown>>(`/api/barang?id=${b.id}`, { method: "DELETE" }, "Gagal menghapus"),
    onSuccess: () => {
      toastSuccess("Terhapus");
      void queryClient.invalidateQueries({ queryKey: ["barang"] });
    },
    onError: (e) => toastError(e.message),
  });

  async function hapus(b: BarangRow) {
    if (!(await confirmHapus(`Hapus "${b.namaBarang}"?`, "Tindakan ini tidak bisa dibatalkan.")))
      return;
    hapusMutasi.mutate(b);
  }

  const kolom = buatKolomBarang({
    bolehUbah,
    bolehHapus,
    onEdit: (b) => {
      setEditTarget(b);
      setModalOpen(true);
    },
    onDelete: hapus,
  });

  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="hidden text-sm text-slate-500 sm:block dark:text-slate-400">
          {data ? `${data.length} barang terdaftar` : ""}
        </p>
        {bolehSimpan && (
          <GlassButton ikon="fa-solid fa-plus" onClick={bukaTambah} className="ml-auto">
            Tambah Barang
          </GlassButton>
        )}
      </div>

      {isPending ? (
        <SkeletonTable rows={6} cols={6} />
      ) : (
        <DataTable
          columns={kolom}
          data={data ?? []}
          pageSize={12}
          emptyTitle="Data belum ada"
          emptyDescription="Belum ada barang. Tambahkan barang pertama untuk mulai berjualan."
          emptyAction={
            bolehSimpan ? (
              <GlassButton ikon="fa-solid fa-plus" onClick={bukaTambah}>
                Tambah Sekarang
              </GlassButton>
            ) : undefined
          }
        />
      )}

      <BarangFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        editTarget={editTarget}
        satuanOpsi={satuanOpsi ?? []}
        kategoriOpsi={kategoriOpsi ?? []}
        onSimpan={simpan}
      />
    </>
  );
}
