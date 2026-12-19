"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import GlassButton from "@/components/ui/GlassButton";
import { RupiahInput } from "@/components/ui/form/Inputs";
import { SkeletonTable } from "@/components/ui/skeleton/Skeleton";
import { toastError, toastSuccess } from "@/components/ui/swal";
import { ambilJson, useApiList, type ApiSukses } from "@/lib/queries";

interface PaketRow {
  id: number;
  kodePaket: string;
  namaPaket: string;
  hargaBulanan: string;
  maxUser: number;
  maxBarang: number;
  fitur: string[];
  isActive: boolean;
}

/** Kelola paket langganan (edit harga/batas/fitur/aktif). */
export default function PaketManager() {
  const qc = useQueryClient();
  const { data, isPending } = useApiList<PaketRow>(["paket"], "/api/platform/paket");
  function ubah(id: number, field: keyof PaketRow, nilai: unknown) {
    qc.setQueryData<PaketRow[]>(["paket"], (old) =>
      old?.map((x) => (x.id === id ? { ...x, [field]: nilai } : x))
    );
  }
  const simpanMutasi = useMutation({
    mutationFn: async (p: PaketRow) =>
      ambilJson<ApiSukses<unknown>>(
        "/api/platform/paket",
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: p.id,
            namaPaket: p.namaPaket,
            hargaBulanan: Number(p.hargaBulanan),
            maxUser: Number(p.maxUser),
            maxBarang: Number(p.maxBarang),
            fitur: p.fitur,
            isActive: p.isActive,
          }),
        },
        "Gagal menyimpan"
      ),
    onSuccess: (_d, p) => {
      toastSuccess(`Paket ${p.kodePaket} tersimpan`);
      void qc.invalidateQueries({ queryKey: ["paket"] });
    },
    onError: (e) => toastError(e.message),
  });
  return isPending ? (
    <SkeletonTable rows={3} cols={4} />
  ) : (
    <div className="grid gap-5 lg:grid-cols-3">
      {(data ?? []).map((p) => (
        <div
          key={p.id}
          className="rounded-3xl border border-line bg-surface p-5 shadow-soft transition hover:border-pv-ink/30 dark:border-line-dark dark:bg-surface-dark dark:hover:border-pv-lime/40"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-lg font-bold">
              {p.namaPaket} <span className="font-data text-xs text-ink-faint">{p.kodePaket}</span>
            </h3>
            <label className="flex cursor-pointer items-center gap-1.5 text-xs">
              <input
                type="checkbox"
                checked={p.isActive}
                onChange={(e) => ubah(p.id, "isActive", e.target.checked)}
                className="h-4 w-4 accent-primary"
              />
              Aktif
            </label>
          </div>
          <div className="mt-4 space-y-3 text-sm">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-ink-soft">Harga / bulan</span>
              <RupiahInput
                value={Number(p.hargaBulanan)}
                onChange={(nilai) => ubah(p.id, "hargaBulanan", nilai)}
                aria-label="Harga per bulan"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-ink-soft">Max User</span>
                <input
                  type="number"
                  min={1}
                  value={p.maxUser}
                  onChange={(e) => ubah(p.id, "maxUser", Number(e.target.value))}
                  className="w-full rounded-[14px] border border-line bg-surface px-3 py-2 font-data focus:border-pv-ink focus:outline-none focus:ring-2 focus:ring-pv-lime/60 dark:border-line-dark dark:bg-surface-dark"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-ink-soft">Max Barang</span>
                <input
                  type="number"
                  min={1}
                  value={p.maxBarang}
                  onChange={(e) => ubah(p.id, "maxBarang", Number(e.target.value))}
                  className="w-full rounded-[14px] border border-line bg-surface px-3 py-2 font-data focus:border-pv-ink focus:outline-none focus:ring-2 focus:ring-pv-lime/60 dark:border-line-dark dark:bg-surface-dark"
                />
              </label>
            </div>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-ink-soft">Fitur (satu per baris)</span>
              <textarea
                rows={4}
                value={p.fitur.join("\n")}
                onChange={(e) => ubah(p.id, "fitur", e.target.value.split("\n").filter(Boolean))}
                className="w-full rounded-[14px] border border-line bg-surface px-3 py-2 text-xs focus:border-pv-ink focus:outline-none focus:ring-2 focus:ring-pv-lime/60 dark:border-line-dark dark:bg-surface-dark"
              />
            </label>
          </div>
          <GlassButton
            className="mt-4 w-full"
            ikon="fa-solid fa-floppy-disk"
            disabled={simpanMutasi.isPending}
            onClick={() => simpanMutasi.mutate(p)}
          >
            Simpan Paket {p.kodePaket}
          </GlassButton>
        </div>
      ))}
    </div>
  );
}
