"use client";

import { useCallback, useEffect, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import DataTable from "@/components/ui/DataTable";
import GlassButton from "@/components/ui/GlassButton";
import { SkeletonTable, EmptyState } from "@/components/ui/skeleton/Skeleton";
import { toastError, toastSuccess, confirmHapus } from "@/components/ui/swal";
import SupplierFormModal, {
  type SupplierFormInput,
} from "./SupplierFormModal";
import type { IzinFlags, SupplierRow } from "@/lib/types/master";

/** Orkestrator modul Supplier — kolom tabel + fetch + aksi. */
export default function SupplierManager({ bolehSimpan, bolehUbah, bolehHapus }: IzinFlags) {
  const [data, setData] = useState<SupplierRow[] | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<SupplierRow | null>(null);

  const muat = useCallback(async () => {
    try {
      const res = await fetch("/api/supplier");
      const json = await res.json();
      if (!json.ok) {
        toastError("Gagal memuat data");
        return;
      }
      setData(json.data);
    } catch {
      toastError("Tidak dapat terhubung ke server");
    }
  }, []);

  useEffect(() => {
    void muat();
  }, [muat]);

  function bukaTambah() {
    setEditTarget(null);
    setModalOpen(true);
  }

  async function simpan(v: SupplierFormInput) {
    try {
      const payload = editTarget ? { id: editTarget.id, ...v } : v;
      const res = await fetch("/api/supplier", {
        method: editTarget ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        toastError(json.pesan ?? "Gagal menyimpan");
        return;
      }
      toastSuccess(editTarget ? "Supplier diubah" : "Supplier ditambahkan");
      setModalOpen(false);
      void muat();
    } catch {
      toastError("Tidak dapat terhubung ke server");
    }
  }

  async function hapus(s: SupplierRow) {
    if (!(await confirmHapus(`Hapus "${s.namaSuplier}"?`))) return;
    try {
      const res = await fetch(`/api/supplier?id=${s.id}`, { method: "DELETE" });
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

  const columns: ColumnDef<SupplierRow, unknown>[] = [
    {
      accessorKey: "kdSuplier",
      header: "Kode",
      cell: (c) => (
        <span className="font-data text-xs text-slate-500 dark:text-slate-400">
          {c.getValue<string>()}
        </span>
      ),
    },
    {
      accessorKey: "namaSuplier",
      header: "Nama Supplier",
      cell: (c) => <span className="font-medium">{c.getValue<string>()}</span>,
    },
    {
      accessorKey: "noTelpHp",
      header: "Telepon/WA",
      cell: (c) => c.getValue<string>() || "-",
    },
    {
      accessorKey: "alamatSuplier",
      header: "Alamat",
      enableSorting: false,
      cell: (c) => (
        <span className="line-clamp-1 max-w-64 text-slate-500 dark:text-slate-400">
          {c.getValue<string>() || "-"}
        </span>
      ),
    },
    {
      id: "aksi",
      header: "",
      enableSorting: false,
      cell: (c) => {
        const s = c.row.original;
        return (
          <div className="flex justify-end gap-2">
            {bolehUbah && (
              <button
                type="button"
                onClick={() => {
                  setEditTarget(s);
                  setModalOpen(true);
                }}
                className="cursor-pointer rounded-lg border border-primary/40 px-3 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary/10"
              >
                <i className="fa-solid fa-pen mr-1.5" aria-hidden="true" />
                Ubah
              </button>
            )}
            {bolehHapus && (
              <button
                type="button"
                onClick={() => hapus(s)}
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
            Tambah Supplier
          </GlassButton>
        )}
      </div>

      {data === null ? (
        <SkeletonTable rows={5} cols={4} />
      ) : (
        <DataTable
          columns={columns}
          data={data}
          pageSize={12}
          emptyTitle="Data belum ada"
          emptyDescription="Belum ada supplier terdaftar."
          emptyAction={
            bolehSimpan ? (
              <GlassButton ikon="fa-solid fa-plus" onClick={bukaTambah}>
                Tambah Sekarang
              </GlassButton>
            ) : undefined
          }
        />
      )}

      <SupplierFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        editTarget={editTarget}
        onSimpan={simpan}
      />
    </>
  );
}
