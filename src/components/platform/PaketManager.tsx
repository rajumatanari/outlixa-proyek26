"use client";

import { useCallback, useEffect, useState } from "react";
import GlassButton from "@/components/ui/GlassButton";
import { SkeletonTable } from "@/components/ui/skeleton/Skeleton";
import { toastError, toastSuccess } from "@/components/ui/swal";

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
  const [data, setData] = useState<PaketRow[] | null>(null);
  const [simpan, setSimpan] = useState(false);

  const muat = useCallback(async () => {
    try {
      const res = await fetch("/api/platform/paket");
      const json = await res.json();
      if (json.ok) setData(json.data);
      else toastError("Gagal memuat paket");
    } catch {
      toastError("Tidak dapat terhubung ke server");
    }
  }, []);

  useEffect(() => {
    void muat();
  }, [muat]);

  function ubah(id: number, field: keyof PaketRow, nilai: unknown) {
    setData((p) => p?.map((x) => (x.id === id ? { ...x, [field]: nilai } : x)) ?? null);
  }

  async function simpanPaket(p: PaketRow) {
    setSimpan(true);
    try {
      const res = await fetch("/api/platform/paket", {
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
      });
      const json = await res.json();
      if (!json.ok) {
        toastError(json.pesan ?? "Gagal menyimpan");
        return;
      }
      toastSuccess(`Paket ${p.kodePaket} tersimpan`);
    } catch {
      toastError("Tidak dapat terhubung ke server");
    } finally {
      setSimpan(false);
    }
  }

  return data === null ? (
    <SkeletonTable rows={3} cols={4} />
  ) : (
    <div className="grid gap-5 lg:grid-cols-3">
      {data.map((p) => (
        <div
          key={p.id}
          className="rounded-2xl border border-white/20 bg-white/60 p-5 backdrop-blur-xl dark:border-white/10 dark:bg-white/5"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-lg font-bold">
              {p.namaPaket}{" "}
              <span className="font-data text-xs text-slate-400">{p.kodePaket}</span>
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
              <span className="mb-1 block text-xs font-medium text-slate-500">Harga / bulan (Rp)</span>
              <input
                type="number"
                min={0}
                value={Number(p.hargaBulanan)}
                onChange={(e) => ubah(p.id, "hargaBulanan", Number(e.target.value))}
                className="w-full rounded-lg border border-black/10 bg-white/70 px-3 py-2 font-data dark:border-white/10 dark:bg-white/5"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-500">Max User</span>
                <input
                  type="number"
                  min={1}
                  value={p.maxUser}
                  onChange={(e) => ubah(p.id, "maxUser", Number(e.target.value))}
                  className="w-full rounded-lg border border-black/10 bg-white/70 px-3 py-2 font-data dark:border-white/10 dark:bg-white/5"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-500">Max Barang</span>
                <input
                  type="number"
                  min={1}
                  value={p.maxBarang}
                  onChange={(e) => ubah(p.id, "maxBarang", Number(e.target.value))}
                  className="w-full rounded-lg border border-black/10 bg-white/70 px-3 py-2 font-data dark:border-white/10 dark:bg-white/5"
                />
              </label>
            </div>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-slate-500">Fitur (satu per baris)</span>
              <textarea
                rows={4}
                value={p.fitur.join("\n")}
                onChange={(e) => ubah(p.id, "fitur", e.target.value.split("\n").filter(Boolean))}
                className="w-full rounded-lg border border-black/10 bg-white/70 px-3 py-2 text-xs dark:border-white/10 dark:bg-white/5"
              />
            </label>
          </div>

          <GlassButton
            className="mt-4 w-full"
            ikon="fa-solid fa-floppy-disk"
            disabled={simpan}
            onClick={() => simpanPaket(p)}
          >
            Simpan Paket {p.kodePaket}
          </GlassButton>
        </div>
      ))}
    </div>
  );
}
