import Image from "next/image";
import type { ColumnDef } from "@tanstack/react-table";
import type { BarangRow } from "@/lib/types/master";

function rupiah(nilai: string): string {
  const n = parseFloat(nilai);
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(isNaN(n) ? 0 : n);
}

interface KolomArgs {
  bolehUbah: boolean;
  bolehHapus: boolean;
  onEdit: (b: BarangRow) => void;
  onDelete: (b: BarangRow) => void;
}

/** Definisi kolom tabel barang (plan.md §12 — dipisah dari orkestrator). */
export function buatKolomBarang({
  bolehUbah,
  bolehHapus,
  onEdit,
  onDelete,
}: KolomArgs): ColumnDef<BarangRow, unknown>[] {
  return [
    {
      accessorKey: "fotoUrl",
      header: "",
      enableSorting: false,
      cell: (c) => {
        const f = c.getValue<string>();
        return f ? (
          <Image
            src={f}
            alt={`Foto barang`}
            width={44}
            height={44}
            className="h-11 w-11 rounded-lg object-cover"
          />
        ) : (
          <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-black/5 text-slate-400 dark:bg-white/5">
            <i className="fa-solid fa-image" aria-hidden="true" />
          </span>
        );
      },
    },
    {
      accessorKey: "kdBarang",
      header: "Kode",
      cell: (c) => (
        <span className="font-data text-xs text-slate-500 dark:text-slate-400">
          {c.getValue<string>()}
        </span>
      ),
    },
    {
      accessorKey: "namaBarang",
      header: "Nama Barang",
      cell: (c) => (
        <span className="block max-w-56">
          <span className="font-medium">{c.getValue<string>()}</span>
          {c.row.original.deskripsiBarang && (
            <span className="block truncate text-xs text-slate-400">
              {c.row.original.deskripsiBarang}
            </span>
          )}
        </span>
      ),
    },
    {
      accessorKey: "kategori",
      header: "Kategori",
      cell: (c) => c.getValue<string>() || "-",
    },
    {
      accessorKey: "satuan",
      header: "Satuan",
      cell: (c) => c.getValue<string>() || "-",
    },
    {
      accessorKey: "stok",
      header: "Stok",
      cell: (c) => {
        const n = c.getValue<number>();
        return n === 0 ? (
          <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-700 dark:bg-red-500/15 dark:text-red-300">
            Habis
          </span>
        ) : (
          <span className="font-data">{n}</span>
        );
      },
    },
    {
      accessorKey: "hargaJual",
      header: "Harga Jual",
      cell: (c) => (
        <span className="font-data">{rupiah(c.getValue<string>())}</span>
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
                onClick={() => onEdit(b)}
                className="cursor-pointer rounded-lg border border-primary/40 px-3 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary/10"
              >
                <i className="fa-solid fa-pen mr-1.5" aria-hidden="true" />
                Ubah
              </button>
            )}
            {bolehHapus && (
              <button
                type="button"
                onClick={() => onDelete(b)}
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
}
