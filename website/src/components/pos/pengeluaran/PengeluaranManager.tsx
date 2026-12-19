"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import DataTable from "@/components/ui/DataTable";
import GlassButton from "@/components/ui/GlassButton";
import { toastError, toastSuccess, confirmHapus } from "@/components/ui/swal";
import { ambilJson, type ApiSukses } from "@/lib/queries";
import { rupiah } from "@/lib/types/transaksi";
import { labelKategoriPengeluaran, type PengeluaranRow } from "@/lib/types/keuangan";
import type { IzinFlags } from "@/lib/types/master";
import PengeluaranFormModal, { type PengeluaranFormInput } from "./PengeluaranFormModal";

function tanggalIndo(s: string): string {
  const d = new Date(`${s}T00:00:00`);
  if (Number.isNaN(d.getTime())) return s;
  return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
}

export default function PengeluaranManager({ bolehSimpan, bolehUbah, bolehHapus }: IzinFlags) {
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<PengeluaranRow | null>(null);
  function bukaTambah() {
    setEditTarget(null);
    setModalOpen(true);
  }
  const simpanMutasi = useMutation({
    mutationFn: async (v: PengeluaranFormInput) => {
      const payload = editTarget ? { id: editTarget.id, ...v } : v;
      return ambilJson<ApiSukses<unknown>>(
        "/api/pengeluaran",
        {
          method: editTarget ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
        "Gagal menyimpan biaya operasional"
      );
    },
    onSuccess: () => {
      toastSuccess(editTarget ? "Biaya operasional diubah" : "Biaya operasional ditambahkan");
      setModalOpen(false);
      void qc.invalidateQueries({ queryKey: ["pengeluaran"] });
      void qc.invalidateQueries({ queryKey: ["laporan", "laba-rugi"] });
    },
    onError: (e) => toastError(e.message),
  });
  async function simpan(v: PengeluaranFormInput): Promise<void> {
    try {
      await simpanMutasi.mutateAsync(v);
    } catch {
      // pesan sudah ditampilkan onError
    }
  }
  const hapusMutasi = useMutation({
    mutationFn: async (p: PengeluaranRow) =>
      ambilJson<ApiSukses<unknown>>(
        `/api/pengeluaran?id=${p.id}`,
        { method: "DELETE" },
        "Gagal menghapus biaya operasional"
      ),
    onSuccess: () => {
      toastSuccess("Terhapus");
      void qc.invalidateQueries({ queryKey: ["pengeluaran"] });
      void qc.invalidateQueries({ queryKey: ["laporan", "laba-rugi"] });
    },
    onError: (e) => toastError(e.message),
  });
  async function hapus(p: PengeluaranRow) {
    if (!(await confirmHapus(`Hapus biaya "${labelKategoriPengeluaran(p.kategori)}"?`))) return;
    hapusMutasi.mutate(p);
  }
  const columns: ColumnDef<PengeluaranRow, unknown>[] = [
    {
      accessorKey: "tanggal",
      header: "Tanggal",
      cell: (c) => <span className="whitespace-nowrap">{tanggalIndo(c.getValue<string>())}</span>,
    },
    {
      accessorKey: "kategori",
      header: "Kategori",
      cell: (c) => <span className="font-medium">{labelKategoriPengeluaran(c.getValue<string>())}</span>,
    },
    {
      accessorKey: "keterangan",
      header: "Keterangan",
      enableSorting: false,
      cell: (c) => (
        <span className="line-clamp-1 max-w-64 text-ink-soft dark:text-ink-faint">
          {c.getValue<string>() || "-"}
        </span>
      ),
    },
    {
      accessorKey: "metodeBayar",
      header: "Metode",
      cell: (c) => c.getValue<string>() || "-",
    },
    {
      accessorKey: "nominal",
      header: "Nominal",
      cell: (c) => (
        <span className="text-right font-data font-semibold">{rupiah(parseFloat(c.getValue<string>()))}</span>
      ),
    },
    {
      id: "aksi",
      header: "",
      enableSorting: false,
      cell: (c) => {
        const p = c.row.original;
        return (
          <div className="flex justify-end gap-2">
            {bolehUbah && (
              <button
                type="button"
                onClick={() => {
                  setEditTarget(p);
                  setModalOpen(true);
                }}
                className="cursor-pointer rounded-[10px] border border-pv-ink/30 px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-pv-lime/40 dark:border-line-dark dark:hover:bg-pv-lime/15"
              >
                <i className="fa-solid fa-pen mr-1.5" aria-hidden="true" />
                Ubah
              </button>
            )}
            {bolehHapus && (
              <button
                type="button"
                onClick={() => hapus(p)}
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
            Tambah Biaya
          </GlassButton>
        )}
      </div>
      <DataTable
        url="/api/pengeluaran"
        queryKey="pengeluaran"
        columns={columns}
        pageSize={10}
        emptyTitle="Belum ada biaya operasional"
        emptyDescription="Catat sewa, listrik, gaji, transport, atau biaya lain agar laba bersih dapat dihitung."
        emptyAction={
          bolehSimpan ? (
            <GlassButton ikon="fa-solid fa-plus" onClick={bukaTambah}>
              Tambah Sekarang
            </GlassButton>
          ) : undefined
        }
      />
      <PengeluaranFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        editTarget={editTarget}
        onSimpan={simpan}
      />
    </>
  );
}
