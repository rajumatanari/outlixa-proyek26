import type { ColumnDef } from "@tanstack/react-table";
import { hargaSetelahDiskon } from "@/lib/types/transaksi";
import type { BarangRow } from "@/lib/types/master";

function rupiah(nilai: number | string): string {
  const n = typeof nilai === "number" ? nilai : parseFloat(nilai);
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
          <img
            src={f}
            alt={`Foto barang`}
            width={44}
            height={44}
            className="h-11 w-11 rounded-lg object-cover"
          />
        ) : (
          <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-surface-muted text-ink-faint dark:bg-surface-dark">
            <i className="fa-solid fa-image" aria-hidden="true" />
          </span>
        );
      },
    },
    {
      accessorKey: "kdBarang",
      header: "Kode",
      cell: (c) => (
        <span className="font-data text-xs text-ink-soft dark:text-ink-faint">{c.getValue<string>()}</span>
      ),
    },
    {
      accessorKey: "namaBarang",
      header: "Nama Barang",
      cell: (c) => (
        <span className="block max-w-56">
          <span className="font-medium">{c.getValue<string>()}</span>
          {c.row.original.deskripsiBarang && (
            <span className="block truncate text-xs text-ink-faint">{c.row.original.deskripsiBarang}</span>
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
      cell: (c) => {
        const b = c.row.original;
        const harga = parseFloat(b.hargaJual || "0");
        const disc = b.potongan ?? 0;
        return (
          <div className="flex flex-col gap-0.5">
            <span className="flex items-center gap-1.5 font-data">
              {rupiah(hargaSetelahDiskon(harga, disc))}
              {disc > 0 && (
                <span className="rounded bg-pv-lime/40 px-1.5 py-0.5 text-[10px] font-semibold text-pv-ink dark:bg-pv-lime/15 dark:text-pv-lime">
                  −{disc}%
                </span>
              )}
            </span>
            {disc > 0 && (
              <span className="font-data text-[11px] text-ink-faint line-through">{rupiah(harga)}</span>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "hargaModal",
      header: "Harga Modal",
      cell: (c) => {
        const modal = c.row.original.hargaModal;
        return (
          <span className="font-data text-ink-soft dark:text-ink-faint">
            {modal === null || modal === undefined ? "—" : rupiah(parseFloat(modal) || 0)}
          </span>
        );
      },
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
                className="cursor-pointer rounded-[10px] border border-pv-ink/30 px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-pv-lime/40 dark:border-line-dark dark:hover:bg-pv-lime/15"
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
