"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import DataTable from "@/components/ui/DataTable";
import GlassCard from "@/components/ui/GlassCard";
import { EmptyState, SkeletonTable } from "@/components/ui/skeleton/Skeleton";
import { toastError, toastSuccess, confirmAksi } from "@/components/ui/swal";
import { ambilJson, useApiList, type ApiSukses } from "@/lib/queries";
import HargaFormModal, { type HargaFormInput } from "./HargaFormModal";

interface BarisHarga {
  idBarang: number;
  kdBarang: string;
  namaBarang: string;
  satuan: string | null;
  hargaAktif: string | null;
  potonganAktif: number | null;
  hargaModal: string | null;
  draftHarga: string | null;
  draftPotongan: number | null;
  draftOleh: string | null;
}

function rupiah(n: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(n);
}

/** Orkestrator Setting Harga — alur draft → terapkan (plan.md §2.2). */
export default function SettingHargaManager() {
  const qc = useQueryClient();
  const { data, isPending } = useApiList<BarisHarga>(["settingHarga"], "/api/setting-harga");
  const [modalTarget, setModalTarget] = useState<BarisHarga | null>(null);

  const draftMutasi = useMutation({
    mutationFn: async (v: { target: BarisHarga; input: HargaFormInput }) =>
      ambilJson<ApiSukses<unknown>>(
        "/api/setting-harga",
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            idBarang: v.target.idBarang,
            hargaBarang: v.input.hargaBarang,
            potongan: v.input.potongan,
          }),
        },
        "Gagal menyimpan draft",
      ),
    onSuccess: (_r, v) => {
      toastSuccess(`Draft harga "${v.target.namaBarang}" tersimpan`);
      setModalTarget(null);
      void qc.invalidateQueries({ queryKey: ["settingHarga"] });
    },
    onError: (e) => toastError(e.message),
  });

  async function simpanDraft(v: HargaFormInput): Promise<void> {
    if (!modalTarget) return;
    try {
      await draftMutasi.mutateAsync({ target: modalTarget, input: v });
    } catch {
      // pesan sudah ditampilkan onError
    }
  }

  const terapkanMutasi = useMutation({
    mutationFn: async (b: BarisHarga) =>
      ambilJson<ApiSukses<unknown>>(
        "/api/setting-harga",
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idBarang: b.idBarang }),
        },
        "Gagal menerapkan",
      ),
    onSuccess: (_r, b) => {
      toastSuccess(`Harga "${b.namaBarang}" aktif & masuk histori`);
      void qc.invalidateQueries({ queryKey: ["settingHarga"] });
    },
    onError: (e) => toastError(e.message),
  });

  async function terapkan(b: BarisHarga) {
    if (
      !(await confirmAksi(
        `Terapkan harga ${rupiah(parseFloat(b.draftHarga ?? "0"))}${b.draftPotongan ? ` (disc ${b.draftPotongan}%)` : ""} untuk "${b.namaBarang}"?`,
        "Harga aktif akan berubah dan tercatat di histori harga.",
        "Ya, Terapkan",
      ))
    )
      return;
    terapkanMutasi.mutate(b);
  }

  const kolom: ColumnDef<BarisHarga, unknown>[] = [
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
      cell: (c) => <span className="font-medium">{c.getValue<string>()}</span>,
    },
    {
      accessorKey: "hargaModal",
      header: "Harga Modal",
      cell: (c) => <span className="font-data text-slate-500">{rupiah(parseFloat(c.getValue<string>() ?? "0"))}</span>,
    },
    {
      accessorKey: "hargaAktif",
      header: "Harga Aktif",
      cell: (c) => {
        const r = c.row.original;
        return r.hargaAktif === null ? (
          <span className="text-xs italic text-slate-400">belum diatur</span>
        ) : (
          <span className="font-data font-semibold">
            {rupiah(parseFloat(r.hargaAktif))}
            {r.potonganAktif ? ` −${r.potonganAktif}%` : ""}
          </span>
        );
      },
    },
    {
      id: "draft",
      header: "Draft Menunggu",
      enableSorting: false,
      cell: (c) => {
        const r = c.row.original;
        return r.draftHarga === null ? (
          <span className="text-xs text-slate-400">—</span>
        ) : (
          <span className="rounded-lg bg-amber-100 px-2.5 py-1 font-data text-xs font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
            {rupiah(parseFloat(r.draftHarga))}
            {r.draftPotongan ? ` −${r.draftPotongan}%` : ""}
            <span className="ml-1.5 opacity-70">oleh {r.draftOleh}</span>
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
            <button
              type="button"
              onClick={() => setModalTarget(b)}
              className="cursor-pointer rounded-lg border border-primary/40 px-3 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary/10"
            >
              <i className="fa-solid fa-pen mr-1.5" aria-hidden="true" />
              Atur Harga
            </button>
            {b.draftHarga !== null && (
              <button
                type="button"
                onClick={() => terapkan(b)}
                className="cursor-pointer rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white shadow transition hover:bg-accent-dark"
              >
                <i className="fa-solid fa-check-double mr-1.5" aria-hidden="true" />
                Terapkan
              </button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <>
      <GlassCard className="mb-4 flex items-start gap-3 p-4 text-sm text-slate-600 dark:text-slate-300">
        <i className="fa-solid fa-circle-info mt-0.5 text-primary" aria-hidden="true" />
        <p>
          Alur sistem lama dipertahankan: <b>Atur Harga</b> menyimpan <b>draft</b> dulu
          → tombol <b>Terapkan</b> mengaktifkan harga &amp; mencatatnya ke histori.
          Harga modal mengikuti pembelian terakhir secara otomatis.
        </p>
      </GlassCard>

      {isPending ? (
        <SkeletonTable rows={6} cols={5} />
      ) : (data ?? []).length === 0 ? (
        <EmptyState
          icon="fa-solid fa-coins"
          title="Data belum ada"
          description="Tambahkan barang terlebih dahulu di menu Barang."
        />
      ) : (
        <DataTable columns={kolom} data={data ?? []} pageSize={12} />
      )}

      <HargaFormModal
        open={modalTarget !== null}
        onClose={() => setModalTarget(null)}
        target={modalTarget}
        onSimpanDraft={simpanDraft}
      />
    </>
  );
}
