"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import DataTable from "@/components/ui/DataTable";
import GlassCard from "@/components/ui/GlassCard";
import { toastError, toastSuccess, confirmAksi } from "@/components/ui/swal";
import { ambilJson, type ApiSukses } from "@/lib/queries";
import { hargaSetelahDiskon } from "@/lib/types/transaksi";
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
        "Gagal menyimpan draft"
      ),
    onSuccess: (_r, v) => {
      toastSuccess(`Draft harga "${v.target.namaBarang}" tersimpan`);
      setModalTarget(null);
      void qc.invalidateQueries({ queryKey: ["settingHarga"] });
      void qc.invalidateQueries({ queryKey: ["barang"] });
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
        "Gagal menerapkan"
      ),
    onSuccess: (_r, b) => {
      toastSuccess(`Harga "${b.namaBarang}" aktif & masuk histori`);
      void qc.invalidateQueries({ queryKey: ["settingHarga"] });
      void qc.invalidateQueries({ queryKey: ["barang"] });
      void qc.invalidateQueries({ queryKey: ["kasirBarang"] });
    },
    onError: (e) => toastError(e.message),
  });
  async function terapkan(b: BarisHarga) {
    const harga = parseFloat(b.draftHarga ?? "0");
    const disc = b.draftPotongan ?? 0;
    const rincian =
      disc > 0
        ? `${rupiah(hargaSetelahDiskon(harga, disc))} (diskon ${disc}% dari ${rupiah(harga)})`
        : rupiah(harga);
    if (
      !(await confirmAksi(
        `Terapkan harga ${rincian} untuk "${b.namaBarang}"?`,
        "Harga aktif akan berubah dan tercatat di histori harga.",
        "Ya, Terapkan"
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
        <span className="font-data text-xs text-ink-soft dark:text-ink-faint">{c.getValue<string>()}</span>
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
      cell: (c) => (
        <span className="font-data text-ink-soft">{rupiah(parseFloat(c.getValue<string>() ?? "0"))}</span>
      ),
    },
    {
      accessorKey: "hargaAktif",
      header: "Harga Aktif",
      cell: (c) => {
        const r = c.row.original;
        if (r.hargaAktif === null) return <span className="text-xs italic text-ink-faint">belum diatur</span>;
        const harga = parseFloat(r.hargaAktif);
        const disc = r.potonganAktif ?? 0;
        return (
          <div className="flex flex-col gap-0.5">
            <span className="flex items-center gap-1.5 font-data font-semibold">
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
      id: "draft",
      header: "Draft Menunggu",
      enableSorting: false,
      cell: (c) => {
        const r = c.row.original;
        if (r.draftHarga === null) return <span className="text-xs text-ink-faint">—</span>;
        const harga = parseFloat(r.draftHarga);
        const disc = r.draftPotongan ?? 0;
        return (
          <div className="flex flex-col gap-0.5">
            <span className="w-fit rounded-lg bg-amber-100 px-2.5 py-1 font-data text-xs font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
              {rupiah(hargaSetelahDiskon(harga, disc))}
              {disc > 0 ? ` −${disc}%` : ""}
              <span className="ml-1.5 opacity-70">oleh {r.draftOleh}</span>
            </span>
            {disc > 0 && (
              <span className="pl-1 font-data text-[11px] text-ink-faint line-through">{rupiah(harga)}</span>
            )}
          </div>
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
              className="cursor-pointer rounded-[10px] border border-pv-ink/30 px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-pv-lime/40 dark:border-line-dark dark:hover:bg-pv-lime/15"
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
      <GlassCard className="mb-4 flex items-start gap-3 p-4 text-sm text-ink-soft dark:text-slate-300">
        <i className="fa-solid fa-circle-info mt-0.5 text-primary" aria-hidden="true" />
        <p>
          Alur sistem lama dipertahankan: <b>Atur Harga</b> menyimpan <b>draft</b> dulu → tombol{" "}
          <b>Terapkan</b> mengaktifkan harga &amp; mencatatnya ke histori. Harga modal mengikuti pembelian
          terakhir secara otomatis.
        </p>
      </GlassCard>
      <DataTable
        url="/api/setting-harga"
        queryKey="settingHarga"
        columns={kolom}
        pageSize={12}
        emptyTitle="Data belum ada"
        emptyDescription="Tambahkan barang terlebih dahulu di menu Barang."
      />
      <HargaFormModal
        open={modalTarget !== null}
        onClose={() => setModalTarget(null)}
        target={modalTarget}
        onSimpanDraft={simpanDraft}
      />
    </>
  );
}
