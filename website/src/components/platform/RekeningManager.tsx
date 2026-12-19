"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import DataTable from "@/components/ui/DataTable";
import GlassButton from "@/components/ui/GlassButton";
import GlassCard from "@/components/ui/GlassCard";
import { toastError, toastSuccess, confirmHapus } from "@/components/ui/swal";
import { ambilJson, type ApiSukses } from "@/lib/queries";

interface RekeningRow {
  id: number;
  namaBank: string;
  noRekening: string;
  atasNama: string;
  isActive: boolean;
}

const kosong = { id: 0, namaBank: "", noRekening: "", atasNama: "", isActive: true };

/** Kelola rekening pembayaran (CRUD). */
export default function RekeningManager() {
  const qc = useQueryClient();
  const [form, setForm] = useState<typeof kosong>(kosong);
  const columns: ColumnDef<RekeningRow, unknown>[] = [
    {
      accessorKey: "namaBank",
      header: "Bank",
      cell: (c) => <span className="font-semibold">{c.getValue<string>()}</span>,
    },
    {
      accessorKey: "noRekening",
      header: "No. Rekening",
      cell: (c) => <span className="font-data">{c.getValue<string>()}</span>,
    },
    { accessorKey: "atasNama", header: "Atas Nama" },
    {
      accessorKey: "isActive",
      header: "Status",
      cell: (c) => (
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
            c.getValue<boolean>()
              ? "bg-pv-lime text-pv-ink"
              : "bg-surface-muted text-ink-soft dark:bg-white/10 dark:text-ink-faint"
          }`}
        >
          {c.getValue<boolean>() ? "Aktif" : "Nonaktif"}
        </span>
      ),
    },
    {
      id: "aksi",
      header: "",
      enableSorting: false,
      cell: (c) => {
        const r = c.row.original;
        return (
          <div className="flex justify-end gap-1.5">
            <button
              type="button"
              onClick={() => setForm(r)}
              className="cursor-pointer rounded-[10px] border border-pv-ink/30 px-2.5 py-1.5 text-xs font-semibold text-ink transition hover:bg-pv-lime/40 dark:border-line-dark dark:hover:bg-pv-lime/15"
            >
              Ubah
            </button>
            <button
              type="button"
              onClick={() => hapus(r)}
              className="cursor-pointer rounded-lg border border-destructive/40 px-2.5 py-1.5 text-xs font-semibold text-destructive hover:bg-red-50 dark:hover:bg-red-500/10"
            >
              Hapus
            </button>
          </div>
        );
      },
    },
  ];
  const simpanMutasi = useMutation({
    mutationFn: async (v: typeof kosong) =>
      ambilJson<ApiSukses<unknown>>(
        "/api/platform/rekening",
        {
          method: v.id ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(v),
        },
        "Gagal menyimpan"
      ),
    onSuccess: () => {
      toastSuccess("Rekening tersimpan");
      setForm(kosong);
      void qc.invalidateQueries({ queryKey: ["rekening"] });
    },
    onError: (e) => toastError(e.message),
  });
  const hapusMutasi = useMutation({
    mutationFn: async (r: RekeningRow) =>
      ambilJson<ApiSukses<unknown>>(
        `/api/platform/rekening?id=${r.id}`,
        { method: "DELETE" },
        "Gagal menghapus"
      ),
    onSuccess: () => {
      toastSuccess("Terhapus");
      void qc.invalidateQueries({ queryKey: ["rekening"] });
    },
    onError: (e) => toastError(e.message),
  });
  async function hapus(r: RekeningRow) {
    if (!(await confirmHapus(`Hapus rekening ${r.namaBank} ${r.noRekening}?`))) return;
    hapusMutasi.mutate(r);
  }
  return (
    <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
      {/* Form */}
      <GlassCard className="h-fit p-5">
        <h3 className="mb-4 font-heading font-semibold">
          {form.id ? `Ubah Rekening #${form.id}` : "Tambah Rekening"}
        </h3>
        <div className="space-y-3 text-sm">
          {(["namaBank", "noRekening", "atasNama"] as const).map((f) => (
            <label key={f} className="block">
              <span className="mb-1 block text-xs font-medium text-ink-soft">
                {f === "namaBank" ? "Nama Bank" : f === "noRekening" ? "Nomor Rekening" : "Atas Nama"}
              </span>
              <input
                value={form[f]}
                onChange={(e) => setForm({ ...form, [f]: e.target.value })}
                className="w-full rounded-lg border border-line bg-surface px-3 py-2 dark:border-line-dark dark:bg-surface-dark"
              />
            </label>
          ))}
          <label className="flex cursor-pointer items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="h-4 w-4 accent-primary"
            />
            Aktif (tampil ke toko)
          </label>
          <div className="flex gap-2 pt-1">
            <GlassButton ikon="fa-solid fa-floppy-disk" onClick={() => simpanMutasi.mutate(form)}>
              Simpan
            </GlassButton>
            {form.id !== 0 && (
              <GlassButton varian="ghost" onClick={() => setForm(kosong)}>
                Batal
              </GlassButton>
            )}
          </div>
        </div>
      </GlassCard>
      {/* Daftar */}
      <div>
        <DataTable
          url="/api/platform/rekening"
          queryKey="rekening"
          columns={columns}
          pageSize={10}
          emptyTitle="Belum ada rekening"
        />
      </div>
    </div>
  );
}
