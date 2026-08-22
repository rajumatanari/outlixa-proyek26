"use client";

import { useCallback, useEffect, useState } from "react";
import GlassButton from "@/components/ui/GlassButton";
import GlassCard from "@/components/ui/GlassCard";
import { EmptyState, SkeletonTable } from "@/components/ui/skeleton/Skeleton";
import { toastError, toastSuccess, confirmHapus } from "@/components/ui/swal";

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
  const [data, setData] = useState<RekeningRow[] | null>(null);
  const [form, setForm] = useState<typeof kosong>(kosong);

  const muat = useCallback(async () => {
    try {
      const res = await fetch("/api/platform/rekening");
      const json = await res.json();
      if (json.ok) setData(json.data);
      else toastError("Gagal memuat rekening");
    } catch {
      toastError("Tidak dapat terhubung ke server");
    }
  }, []);

  useEffect(() => {
    void muat();
  }, [muat]);

  async function simpan() {
    try {
      const metode = form.id ? "PATCH" : "POST";
      const res = await fetch("/api/platform/rekening", {
        method: metode,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!json.ok) {
        toastError(json.pesan ?? "Gagal menyimpan");
        return;
      }
      toastSuccess("Rekening tersimpan");
      setForm(kosong);
      void muat();
    } catch {
      toastError("Tidak dapat terhubung ke server");
    }
  }

  async function hapus(r: RekeningRow) {
    if (!(await confirmHapus(`Hapus rekening ${r.namaBank} ${r.noRekening}?`))) return;
    try {
      const res = await fetch(`/api/platform/rekening?id=${r.id}`, { method: "DELETE" });
      if (!(await res.json()).ok) {
        toastError("Gagal menghapus");
        return;
      }
      toastSuccess("Terhapus");
      void muat();
    } catch {
      toastError("Tidak dapat terhubung ke server");
    }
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
              <span className="mb-1 block text-xs font-medium text-slate-500">
                {f === "namaBank" ? "Nama Bank" : f === "noRekening" ? "Nomor Rekening" : "Atas Nama"}
              </span>
              <input
                value={form[f]}
                onChange={(e) => setForm({ ...form, [f]: e.target.value })}
                className="w-full rounded-lg border border-black/10 bg-white/70 px-3 py-2 dark:border-white/10 dark:bg-white/5"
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
            <GlassButton ikon="fa-solid fa-floppy-disk" onClick={simpan}>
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
        {data === null ? (
          <SkeletonTable rows={3} cols={3} />
        ) : data.length === 0 ? (
          <EmptyState icon="fa-solid fa-building-columns" title="Belum ada rekening" />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-white/20 bg-white/60 backdrop-blur-xl dark:border-white/10 dark:bg-white/5">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-black/5 text-xs uppercase text-slate-500 dark:border-white/10 dark:text-slate-400">
                  <th className="px-4 py-3 font-heading">Bank</th>
                  <th className="px-4 py-3 font-heading">No. Rekening</th>
                  <th className="px-4 py-3 font-heading">Atas Nama</th>
                  <th className="px-4 py-3 text-center font-heading">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {data.map((r) => (
                  <tr key={r.id} className="border-b border-black/5 last:border-b-0 dark:border-white/5">
                    <td className="px-4 py-2.5 font-semibold">{r.namaBank}</td>
                    <td className="px-4 py-2.5 font-data">{r.noRekening}</td>
                    <td className="px-4 py-2.5">{r.atasNama}</td>
                    <td className="px-4 py-2.5 text-center">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          r.isActive
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                            : "bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-slate-400"
                        }`}
                      >
                        {r.isActive ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => setForm(r)}
                        className="mr-2 cursor-pointer rounded-lg border border-primary/40 px-2.5 py-1.5 text-xs font-semibold text-primary hover:bg-primary/10"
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
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
