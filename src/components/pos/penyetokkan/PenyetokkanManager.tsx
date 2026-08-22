"use client";

import { useCallback, useEffect, useState } from "react";
import GlassButton from "@/components/ui/GlassButton";
import GlassCard from "@/components/ui/GlassCard";
import GlassModal from "@/components/ui/GlassModal";
import { EmptyState, SkeletonTable } from "@/components/ui/skeleton/Skeleton";
import { toastError, toastSuccess } from "@/components/ui/swal";
import { tanggalWib } from "@/lib/format";

interface BarangPilih {
  id: number;
  kdBarang: string;
  namaBarang: string;
  stok: number;
}
interface Baris {
  idBarang: number;
  nama: string;
  qty: number;
}
interface Riwayat {
  id: number;
  kdPenyetokkan: string;
  tglWktNyetok: string | null;
  usernameNyetok: string | null;
  totalInputanNyetok: number;
}

/** Form penyetokan + riwayat nyetok (Fase 3.7). */
export default function PenyetokkanManager() {
  const [barangList, setBarangList] = useState<BarangPilih[] | null>(null);
  const [riwayat, setRiwayat] = useState<Riwayat[] | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [baris, setBaris] = useState<Baris[]>([]);
  const [loading, setLoading] = useState(false);

  const muat = useCallback(async () => {
    try {
      const [resB, resP] = await Promise.all([fetch("/api/kasir/barang"), fetch("/api/penyetokkan")]);
      const jsonB = await resB.json();
      if (jsonB.ok) setBarangList(jsonB.data);
      const jsonP = await resP.json();
      if (jsonP.ok) setRiwayat(jsonP.data);
    } catch {
      toastError("Gagal memuat data");
    }
  }, []);

  useEffect(() => {
    void muat();
  }, [muat]);

  async function simpan() {
    setLoading(true);
    try {
      const res = await fetch("/api/penyetokkan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: baris.map((b) => ({ idBarang: b.idBarang, qty: b.qty })) }),
      });
      const json = await res.json();
      if (!json.ok) {
        toastError(json.pesan ?? "Gagal menyimpan");
        return;
      }
      toastSuccess(`Penyetokkan ${json.data.kode} tersimpan (+${json.data.totalInputan} item)`);
      setModalOpen(false);
      setBaris([]);
      void muat();
    } catch {
      toastError("Tidak dapat terhubung ke server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <GlassButton ikon="fa-solid fa-boxes-packing" onClick={() => setModalOpen(true)}>
          Nyetok Barang
        </GlassButton>
      </div>

      <h2 className="font-heading text-lg font-semibold">
        <i className="fa-solid fa-clock-rotate-left mr-2 text-primary" aria-hidden="true" />
        Riwayat Penyetokkan
      </h2>

      {riwayat === null ? (
        <SkeletonTable rows={4} cols={4} />
      ) : riwayat.length === 0 ? (
        <EmptyState icon="fa-solid fa-boxes-stacked" title="Belum ada penyetokkan" description="Riwayat nyetok barang akan tampil di sini." />
      ) : (
        <GlassCard className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead>
              <tr className="border-b border-black/5 text-xs uppercase text-slate-500 dark:border-white/10 dark:text-slate-400">
                <th className="px-5 py-3 font-heading">Kode</th>
                <th className="px-5 py-3 font-heading">Tanggal</th>
                <th className="px-5 py-3 font-heading">Operator</th>
                <th className="px-5 py-3 text-center font-heading">Total Input</th>
              </tr>
            </thead>
            <tbody>
              {riwayat.map((r) => (
                <tr key={r.id} className="border-b border-black/5 last:border-b-0 dark:border-white/5">
                  <td className="px-5 py-3 font-data text-xs">{r.kdPenyetokkan}</td>
                  <td className="px-5 py-3">{tanggalWib(r.tglWktNyetok)}</td>
                  <td className="px-5 py-3">{r.usernameNyetok ?? "-"}</td>
                  <td className="px-5 py-3 text-center font-data font-semibold">{r.totalInputanNyetok}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </GlassCard>
      )}

      <GlassModal open={modalOpen} onClose={() => setModalOpen(false)} title="Nyetok Barang" size="lg">
        {barangList === null ? (
          <SkeletonTable rows={3} cols={3} />
        ) : (
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-600 dark:text-slate-300">
                Pilih Barang
              </label>
              <select
                aria-label="Pilih barang untuk disetok"
                value=""
                onChange={(e) => {
                  const b = barangList.find((x) => x.id === Number(e.target.value));
                  if (b && !baris.some((x) => x.idBarang === b.id)) {
                    setBaris((p) => [...p, { idBarang: b.id, nama: b.namaBarang, qty: 1 }]);
                  }
                  e.target.value = "";
                }}
                className="w-full cursor-pointer appearance-none rounded-xl border border-slate-300/70 bg-white/70 px-4 py-2.5 text-sm dark:border-white/15 dark:bg-white/5 dark:text-slate-100"
              >
                <option value="">— Pilih barang —</option>
                {barangList.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.kdBarang} · {b.namaBarang} (stok sekarang {b.stok})
                  </option>
                ))}
              </select>
            </div>

            {baris.length === 0 ? (
              <EmptyState icon="fa-solid fa-plus" title="Belum ada item" />
            ) : (
              baris.map((b) => (
                <div key={b.idBarang} className="flex items-center gap-3 rounded-xl border border-black/5 p-3 dark:border-white/10">
                  <span className="flex-1 truncate text-sm font-semibold">{b.nama}</span>
                  <input
                    type="number"
                    min={1}
                    value={b.qty}
                    onChange={(e) =>
                      setBaris((p) =>
                        p.map((x) => (x.idBarang === b.idBarang ? { ...x, qty: Math.max(1, Number(e.target.value)) } : x)),
                      )
                    }
                    aria-label={`Qty masuk ${b.nama}`}
                    className="w-20 rounded-lg border border-black/10 px-2 py-1.5 font-data dark:border-white/10 dark:bg-white/5"
                  />
                  <button
                    type="button"
                    onClick={() => setBaris((p) => p.filter((x) => x.idBarang !== b.idBarang))}
                    aria-label={`Hapus ${b.nama}`}
                    className="cursor-pointer rounded-md p-1.5 text-slate-400 hover:text-destructive"
                  >
                    <i className="fa-solid fa-xmark" aria-hidden="true" />
                  </button>
                </div>
              ))
            )}

            <div className="flex justify-end gap-2">
              <GlassButton varian="ghost" onClick={() => setModalOpen(false)}>
                Batal
              </GlassButton>
              <GlassButton ikon="fa-solid fa-floppy-disk" onClick={simpan} disabled={loading || baris.length === 0}>
                {loading ? "Menyimpan…" : "Simpan Penyetokkan"}
              </GlassButton>
            </div>
          </div>
        )}
      </GlassModal>
    </div>
  );
}
